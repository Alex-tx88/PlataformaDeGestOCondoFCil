import useLocalStorage from "./useLocalStorage";
import {
  initialCondominiums,
  initialCredentials,
  initialInvites,
  initialMemberships,
} from "../data/tenantMock";
import type { Condominium, Invite, LoginCredential, Membership } from "../types";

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
  const [credentials, setCredentials] = useLocalStorage<LoginCredential[]>(
    "condofacil-credentials",
    initialCredentials,
  );
  return {
    condominiums,
    setCondominiums,
    memberships,
    setMemberships,
    invites,
    setInvites,
    credentials,
    setCredentials,
  };
}
