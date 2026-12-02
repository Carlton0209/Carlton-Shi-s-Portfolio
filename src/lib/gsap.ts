import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'

// Register once for the whole app, before any useGSAP() call runs.
gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText)

export const MOTION_OK = '(prefers-reduced-motion: no-preference)'
export const FINE_POINTER = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'

/**
 * Props an entrance leaves inline. Clearing them hands hover transforms back to CSS. Entrances also set
 * `transition: none` first, because a CSS transition on `transform` would smear every GSAP frame.
 */
export const CLEAR_ENTRANCE = 'transform,opacity,visibility,transition'

export { gsap, ScrollTrigger, SplitText, useGSAP }
