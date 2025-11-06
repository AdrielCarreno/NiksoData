import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { projectService } from '../services/api'
import toast from 'react-hot-toast'

const SOURCES = [
  { value: 'googlemaps', label: 'Google Maps' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'linkedin', label: 'LinkedIn' }
]

const CreateProject = () => {
  const [formData, setFormData] = useState({
    name: '',
    source: 'googlemaps',
    dataType: '',
    searchParams: {}
  })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await projectService.createProject(formData)
      toast.success('Project created successfully!')
      navigate(`/projects/${response.data.project.id}`)
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create project')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Create New Project</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
              Project Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              placeholder="e.g., Restaurant Reviews in NYC"
              value={formData.name}
              onChange={handleChange}
            />
          </div>

          <div>
            <label htmlFor="source" className="block text-sm font-medium text-gray-700 mb-2">
              Data Source
            </label>
            <select
              id="source"
              name="source"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              value={formData.source}
              onChange={handleChange}
            >
              {SOURCES.map((source) => (
                <option key={source.value} value={source.value}>
                  {source.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="dataType" className="block text-sm font-medium text-gray-700 mb-2">
              Data Type
            </label>
            <input
              type="text"
              id="dataType"
              name="dataType"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              placeholder="e.g., reviews, users, posts, businesses"
              value={formData.dataType}
              onChange={handleChange}
            />
            <p className="mt-1 text-sm text-gray-500">
              Specify what type of data you want to collect
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search Parameters (JSON)
            </label>
            <textarea
              name="searchParams"
              rows={6}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 font-mono text-sm"
              placeholder='{"query": "restaurants", "location": "New York", "limit": 100}'
              value={JSON.stringify(formData.searchParams, null, 2)}
              onChange={(e) => {
                try {
                  const params = JSON.parse(e.target.value)
                  setFormData({ ...formData, searchParams: params })
                } catch (err) {
                  // Invalid JSON, ignore
                }
              }}
            />
            <p className="mt-1 text-sm text-gray-500">
              Enter search parameters as JSON. Parameters vary by source.
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/projects')}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create Project'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default CreateProject
