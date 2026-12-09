import { defineCliConfig } from 'sanity/cli'
import { projectId, dataset } from './project'

export default defineCliConfig({
    api: { projectId, dataset },
    // Dirección fija del panel: https://sosimo.sanity.studio (así "npm run deploy" no pregunta)
    studioHost: 'sosimo',
})
