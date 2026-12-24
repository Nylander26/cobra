import { magicLinkClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  // Alta de un campo en /signup: el enlace mágico es la vía principal y el
  // plugin del servidor ya existía para el burofax.
  plugins: [magicLinkClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;
