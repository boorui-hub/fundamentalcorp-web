import type {Application} from '@/payload-types'
export function applicationImage(d:Application,hero=false){const preferred=hero?d.heroImage:d.image;const m=typeof preferred==='object'?preferred:null;return {src:m?.url||d.fallbackImage||'/images/industry/circuit.jpg',alt:m?.alt||d.title,illustration:!m}}
