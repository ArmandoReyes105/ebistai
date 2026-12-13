import { Stage, Status } from "./enums"

export interface PortalApplication {
  id: string
  jobTitle: string
  company: string
  status: Status
  stage: Stage
}

export interface Portal {
  id: string
  name: string
  url: string
  notes?: string | null
  applications: PortalApplication[]
  // Row version read with the portal; sent back on update so a stale save is rejected.
  version: number
}

export interface SavePortalRequest {
  name: string
  url: string
  notes?: string
}

// The `version` of the portal being edited. A newer change answers 409 concurrent_update.
export interface UpdatePortalRequest extends SavePortalRequest {
  version: number
}
