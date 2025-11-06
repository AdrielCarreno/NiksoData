import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { projectService, scrapeService, exportService } from '../services/api'
import toast from 'react-hot-toast'
import {
  ArrowPathIcon,
  XCircleIcon,
  ArrowDownTrayIcon
} from '@heroicons/react/24/outline'

const ProjectDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(true)
  const [scraping, setScraping] = useState(false)

  useEffect(() => {
    fetchProject()
    const interval = setInterval(fetchProject, 5000) // Poll every 5 seconds
    return () => clearInterval(interval)
  }, [id])

  const fetchProject = async () => {
    try {
      const response = await projectService.getProject(id)
      setProject(response.data.project)
    } catch (error) {
      toast.error('Failed to load project')
    } finally {
      setLoading(false)
    }
  }

  const handleStartScrape = async () => {
    setScraping(true)
    try {
      await scrapeService.start(id)
      toast.success('Scraping started!')
      fetchProject()
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to start scraping')
    } finally {
      setScraping(false)
    }
  }

  const handleCancelScrape = async () => {
    if (!window.confirm('Are you sure you want to cancel this scraping job?')) {
      return
    }

    try {
      const scrapeJob = project?.scrapeJobs?.[0]
      if (scrapeJob) {
        await scrapeService.cancel(scrapeJob.id)
        toast.success('Scraping cancelled')
        fetchProject()
      }
    } catch (error) {
      toast.error('Failed to cancel scraping')
    }
  }

  const handleExport = async (format) => {
    try {
      const service = format === 'csv' ? exportService.exportCSV : exportService.exportJSON
      const response = await service(id)
      
      const blob = new Blob([response.data])
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `datanikso-${id}.${format}`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      
      toast.success(`Exported as ${format.toUpperCase()}`)
    } catch (error) {
      toast.error('Failed to export')
    }
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Project not found</p>
      </div>
    )
  }

  const canStart = project.status === 'pending' || project.status === 'failed' || project.status === 'cancelled'
  const canCancel = project.status === 'running'
  const canExport = project.status === 'completed' && project.resultsUrl

  return (
    <div>
      <div className="mb-8">
        <button
          onClick={() => navigate('/projects')}
          className="text-sm text-gray-600 hover:text-gray-900 mb-4"
        >
          ← Back to Projects
        </button>
        <h1 className="text-3xl font-bold text-gray-900">{project.name}</h1>
        <p className="text-gray-600 mt-1">
          {project.source} • {project.dataType}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Project Info */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Project Details</h2>
            <dl className="space-y-3">
              <div>
                <dt className="text-sm font-medium text-gray-500">Status</dt>
                <dd className="mt-1 text-sm text-gray-900 capitalize">{project.status}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Source</dt>
                <dd className="mt-1 text-sm text-gray-900 capitalize">{project.source}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Data Type</dt>
                <dd className="mt-1 text-sm text-gray-900">{project.dataType}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Results Count</dt>
                <dd className="mt-1 text-sm text-gray-900">{project.resultsCount || 0}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Credits Used</dt>
                <dd className="mt-1 text-sm text-gray-900">{project.creditsUsed || 0}</dd>
              </div>
            </dl>
          </div>

          {/* Search Parameters */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Search Parameters</h2>
            <pre className="bg-gray-50 p-4 rounded-md text-sm overflow-x-auto">
              {JSON.stringify(project.searchParams, null, 2)}
            </pre>
          </div>
        </div>

        <div className="space-y-6">
          {/* Actions */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Actions</h2>
            <div className="space-y-3">
              {canStart && (
                <button
                  onClick={handleStartScrape}
                  disabled={scraping}
                  className="w-full flex items-center justify-center px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50"
                >
                  <ArrowPathIcon className="w-5 h-5 mr-2" />
                  {scraping ? 'Starting...' : 'Start Scraping'}
                </button>
              )}

              {canCancel && (
                <button
                  onClick={handleCancelScrape}
                  className="w-full flex items-center justify-center px-4 py-2 border border-red-300 rounded-md text-sm font-medium text-red-700 bg-red-50 hover:bg-red-100"
                >
                  <XCircleIcon className="w-5 h-5 mr-2" />
                  Cancel Scraping
                </button>
              )}

              {canExport && (
                <>
                  <button
                    onClick={() => handleExport('csv')}
                    className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                  >
                    <ArrowDownTrayIcon className="w-5 h-5 mr-2" />
                    Export CSV
                  </button>
                  <button
                    onClick={() => handleExport('json')}
                    className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                  >
                    <ArrowDownTrayIcon className="w-5 h-5 mr-2" />
                    Export JSON
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Status Info */}
          {project.status === 'running' && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                Scraping in progress... This page will update automatically.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ProjectDetail
