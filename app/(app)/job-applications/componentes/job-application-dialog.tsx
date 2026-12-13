"use client"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog"
import { PlusIcon } from "lucide-react"
import { useState } from "react"
import ApplicationForm from "./application-form"
import { APPLICATION_DIALOG_CLASS } from "./application-form-classes"

interface JobApplicationDialogProps {
  onCreated?: () => void
}

const JobApplicationDialog = ({ onCreated }: JobApplicationDialogProps) => {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            aria-label="Nueva postulación"
            className="h-11 gap-2 bg-foreground px-3.5 text-[15px] font-semibold text-background hover:bg-foreground/90 md:h-12 md:gap-2.5 md:px-[22px]"
          >
            <PlusIcon className="size-[18px]" />
            {/* Short label on phones so it fits beside the title. */}
            <span className="md:hidden">Nueva</span>
            <span className="max-md:hidden">Nueva postulación</span>
          </Button>
        }
      />

      <DialogContent
        showCloseButton={false}
        className={APPLICATION_DIALOG_CLASS}
      >
        <ApplicationForm
          onSuccess={() => {
            setOpen(false)
            onCreated?.()
          }}
        />
      </DialogContent>
    </Dialog>
  )
}

export default JobApplicationDialog
