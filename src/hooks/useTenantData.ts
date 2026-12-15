import useLocalStorage from "./useLocalStorage";
import { initialCondominiums, initialInvites, initialMemberships } from "../data/tenantMock";
import type { Condominium, Invite, Membership } from "../types";

export default function useTenantData() {
  const [condominiums, setCondominiums] = useLocalStorage<Condominium[]>(
    "condofacil-condominiums",
    initialCondominiums,
  );
  const [memberships, setMemberships] = useLocalStorage<Membership[]>(
    "condofacil-memberships",
    initialMemberships,
  );
  const [invites, setInvites] = useLocalStorage<Invite[]>("condofacil-invites", initialInvites);
  return { condominiums, setCondominiums, memberships, setMemberships, invites, setInvites };
}
