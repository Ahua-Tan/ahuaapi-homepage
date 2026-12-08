import docs from './docs.generated.json'
import { createAssistant } from './assistant.js'

const handle = createAssistant(docs)
export default { fetch: handle }
