import { Liveblocks } from "@liveblocks/node";
import { ConvexHttpClient } from "convex/browser";
import { auth, currentUser } from "@clerk/nextjs/server";
import { api } from "../../../../convex/_generated/api";

interface CustomSessionClaims {
  org_id?: string;
  organization_id?: string;
  o?: {
    id?: string;
  };
}

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);
const liveblocks = new Liveblocks({
  secret: process.env.LIVEBLOCKS_SECRET_KEY!,
});

export async function POST(req: Request) {
  const { sessionClaims } = await auth();

  if (!sessionClaims) {
    return new Response("Unauthorized", { status: 401 });
  }

  const user = await currentUser();
  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { room } = await req.json();

  let document;
  try {
    document = await convex.query(api.document.getById, { id: room });
  } catch {
    return new Response("Internal Server Error while fetching document", {
      status: 500,
    });
  }

  if (!document) {
    return new Response("Unauthorized", { status: 401 });
  }

  const claims = sessionClaims as unknown as CustomSessionClaims;
  const currentOrgId =
    claims.org_id ?? claims.organization_id ?? claims.o?.id ?? null;

  const isOwner = document.ownerId === user.id;
  const isOrganizationMember =
    Boolean(
      document.organizationId &&
      currentOrgId &&
      document.organizationId === currentOrgId
    );

  if (!isOwner && !isOrganizationMember) {
    return new Response("Unauthorized", { status: 401 });
  }

  const session = liveblocks.prepareSession(user.id, {
    userInfo: {
      name: user.fullName ??  user.primaryEmailAddress?.emailAddress ?? "Anonymous",
      avatar: user.imageUrl,
    },
  });

  session.allow(room, session.FULL_ACCESS);
  const { body, status } = await session.authorize();

  return new Response(body, { status });
}
