import useLocalStorage from "./useLocalStorage";
import {
  initialCondominiums,
  initialInvites,
  initialMemberships,
  initialBlocks,
  initialUnits,
} from "../data/tenantMock";
import type { Block, Condominium, Invite, Membership, Unit } from "../types";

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
  const [blocks, setBlocks] = useLocalStorage<Block[]>("condofacil-blocks", initialBlocks);
  const [units, setUnits] = useLocalStorage<Unit[]>("condofacil-units", initialUnits);
  return {
    condominiums,
    setCondominiums,
    memberships,
    setMemberships,
    invites,
    setInvites,
    blocks,
    setBlocks,
    units,
    setUnits,
  };
}
