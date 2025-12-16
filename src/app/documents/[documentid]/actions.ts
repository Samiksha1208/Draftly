"use server";

import {Id} from "../../../../convex/_generated/dataModel"
import {api} from "../../../../convex/_generated/api"
import { auth, clerkClient } from "@clerk/nextjs/server";
import { ConvexHttpClient } from "convex/browser";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);


type SessionClaims = {
  orgId?: string;
  org_id?: string;
  o?: { id?: string };
};

export async function getDocuments(ids: Id<"documents">[]) {
  return await convex.query(api.document.getByIds,{ids})
}

export async function getUsers() {
  const { sessionClaims } = await auth();
  const clerk = await clerkClient();

  const claims = sessionClaims as SessionClaims;

  const orgId = claims.orgId ?? claims.org_id ?? claims.o?.id;

  const response = await clerk.users.getUserList({
    organizationId: orgId ? [orgId] : undefined,
  });

  const users = response.data.map((user) => ({
    id: user.id,
    name:
      user.fullName ??
      user.primaryEmailAddress?.emailAddress ??
      "Anonymous",
    avatar: user.imageUrl,
  }));

  return users;
}
