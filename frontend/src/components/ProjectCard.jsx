import { Link } from 'react-router-dom'
import {
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline'

const statusConfig = {
  pending: { color: 'yellow', icon: ClockIcon, label: 'Pending' },
  running: { color: 'blue', icon: ArrowPathIcon, label: 'Running' },
  completed: { color: 'green', icon: CheckCircleIcon, label: 'Completed' },
  failed: { color: 'red', icon: XCircleIcon, label: 'Failed' },
  cancelled: { color: 'gray', icon: XCircleIcon, label: 'Cancelled' }
}

const ProjectCard = ({ project }) => {
  const status = statusConfig[project.status] || statusConfig.pending
  const StatusIcon = status.icon

  return (
    <Link
      to={`/projects/${project.id}`}
      className="block bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            {project.name}
          </h3>
          <p className="text-sm text-gray-500 capitalize">
            {project.source} • {project.dataType}
          </p>
        </div>
        <div
          className={`flex items-center px-3 py-1 rounded-full text-xs font-medium bg-${status.color}-100 text-${status.color}-800`}
        >
          <StatusIcon className="w-4 h-4 mr-1" />
          {status.label}
        </div>
      </div>

      <div className="flex items-center justify-between text-sm text-gray-600">
        <span>{project.resultsCount || 0} results</span>
        <span>{project.creditsUsed || 0} credits used</span>
      </div>
    </Link>
  )
}

export default ProjectCard
