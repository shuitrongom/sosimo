import {objectTypes} from './objects'
import {siteSettings} from './siteSettings'
import {homePage} from './homePage'
import {product} from './product'
import {industry} from './industry'
import {video} from './video'
import {faq} from './faq'
import {post} from './post'

export const schemaTypes = [...objectTypes, siteSettings, homePage, product, industry, video, faq, post]
