import {getStore} from '@netlify/blobs'
import {portal} from '../../portal.mjs'
export default req=>portal(req,getStore('client-briefs'),process.env.PORTAL_ADMIN_TOKEN)
export const config={path:'/api/portal',rateLimit:{windowLimit:30,windowSize:60,aggregateBy:['ip']}}