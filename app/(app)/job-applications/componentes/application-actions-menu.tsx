"use client"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { canRevive } from "@/lib/domain/application-rules"
import { safeHttpUrl } from "@/lib/safe-url"
import { JobApplication } from "@/types/job-application.types"
import {
  Ellipsis,
  RotateCcw,
  SquareArrowOutUpRight,
  SquarePen,
  Trash,
} from "lucide-react"
import { useState } from "react"
import DeleteApplicationDialog from "./delete-application-dialog"
import UpdateApplicationDialog from "./update-application-dialog"

interface ApplicationActionsMenuProps {
  jobApplication: JobApplication
  onRevive: (id: string) => Promise<unknown>
  onDelete: (id: string) => Promise<void>
  onUpdated: (updated?: JobApplication) => void
}

// The "⋯" menu shared by the table row and the mobile card, with its dialogs.
const ApplicationActionsMenu = ({
  jobApplication,
  onRevive,
  onDelete,
  onUpdated,
}: ApplicationActionsMenuProps) => {
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

  const postingUrl = safeHttpUrl(jobApplication.jobPostingUrl)
  const portalUrl = safeHttpUrl(jobApplication.portalUrl)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              className="size-11"
              aria-label={`Opciones de ${jobApplication.jobTitle}`}
            >
              <Ellipsis />
            </Button>
          }
        />
        <DropdownMenuContent align="end">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Mi Postulación</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {postingUrl && (
              <DropdownMenuItem
                render={
                  <a
                    href={postingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
              >
                <SquareArrowOutUpRight /> Ver vacante
              </DropdownMenuItem>
            )}
            {portalUrl && (
              <DropdownMenuItem
                render={
                  <a
                    href={portalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
              >
                <SquareArrowOutUpRight /> Abrir portal
              </DropdownMenuItem>
            )}
            {/* Kept in the menu, not inline, so reviving is deliberate. */}
            {canRevive(jobApplication) && (
              <DropdownMenuItem
                onClick={() => void onRevive(jobApplication.id)}
              >
                <RotateCcw /> Revivir
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={() => setIsUpdateDialogOpen(true)}>
              <SquarePen /> Editar
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => {
                setDeleteDialogOpen(true)
              }}
            >
              <Trash /> Eliminar
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <DeleteApplicationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={onDelete}
        application={jobApplication}
      />

      <UpdateApplicationDialog
        open={isUpdateDialogOpen}
        onOpenChange={setIsUpdateDialogOpen}
        application={jobApplication}
        onCreated={onUpdated}
      />
    </>
  )
}

export default ApplicationActionsMenu
