"use client"

import { Dialog, DialogContent } from "@/components/ui/dialog"
import { JobApplication } from "@/types/job-application.types"
import { useRef } from "react"
import ApplicationForm from "./application-form"
import { APPLICATION_DIALOG_CLASS } from "./application-form-classes"

interface UpdateApplicationDialogProps {
  application: JobApplication | null
  onCreated?: (updated?: JobApplication) => void
  open: boolean
  onOpenChange: (open: boolean) => void
}

const UpdateApplicationDialog = ({
  application,
  open,
  onCreated,
  onOpenChange,
}: UpdateApplicationDialogProps) => {
  // Set when a save hit concurrent_update: the data is stale, so closing the
  // dialog reloads it and the next edit starts from the current version.
  const staleRef = useRef(false)

  if (application === null) return

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next)
    if (!next && staleRef.current) {
      staleRef.current = false
      onCreated?.()
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        className={APPLICATION_DIALOG_CLASS}
      >
        <ApplicationForm
          application={application}
          onConflict={() => {
            staleRef.current = true
          }}
          onSuccess={(updated) => {
            staleRef.current = false
            onOpenChange(false)
            onCreated?.(updated)
          }}
        />
      </DialogContent>
    </Dialog>
  )
}

export default UpdateApplicationDialog
