import { Suspense } from "react"
import JobApplicationList from "./componentes/job-application-list"
import { auth } from "@clerk/nextjs/server"

const JobApplicationsPage = async () => {
  await auth.protect()

  return (
    // flex-1: on tall screens the list fills the space under the header and the
    // table owns its own scroll. No min-h-0, so when the content's minimum
    // (cards on phones, the table's 32rem on short screens) is taller, this box
    // grows, the content area scrolls the page and the bottom padding stays.
    <div className="flex w-full flex-1 flex-col px-4 py-4 sm:px-8">
      {/* useSearchParams needs a Suspense boundary for the production build. */}
      <Suspense fallback={null}>
        <JobApplicationList />
      </Suspense>
    </div>
  )
}

export default JobApplicationsPage
