import { withBase } from '../lib/asset'
import { tfImage } from './trueForm'

/** Studio campaign: Cycles stills of the same car, each lit on its own (build_true_form.py --task campaign). */
export type CampaignFrame = {
  id: string
  title: string
  lens: string
  note: string
  alt: string
}

export const campaignFrames = {
  profile: {
    id: 'profile', title: 'Profile', lens: '100 mm',
    note: 'Camera at 0.62 m. A 9 m specular-only strip above the shoulder draws the body line. A far-side rim and a soft roof scrim hold the top edge, two low kickers lift the tires, and a dim cyc glows far behind.',
    alt: 'Silver concept coupe in left profile in a dark studio, a long highlight along its shoulder and a pale glow on the horizon behind it.',
  },
  signature: {
    id: 'signature', title: 'Red signature', lens: '85 mm',
    note: 'Dead ahead, lamps on. Two red gels behind the car rim the body and a red cyc glows low. Two white strips find the front corners, one strip across the nose draws the hood edge, and a dim scrim lifts the hood.',
    alt: 'The silver coupe head-on with its headlamps lit, red light glowing low behind it and outlining its edges in red.',
  },
  threeQuarter: {
    id: 'three-quarter', title: 'Low key', lens: '70 mm',
    note: 'Front three-quarter. A top strip, a fender strip, the lamps and a rear rim. Nothing fills the shadows.',
    alt: 'The silver coupe from the front three-quarter in near darkness, lit by a line along the roof, a highlight on the front fender and its headlamps.',
  },
  spot: {
    id: 'spot', title: 'One spot', lens: '55 mm',
    note: 'Rear three-quarter under one hard spot 7.2 m up, in thin haze. A reflection-only scrim gives the roof a highlight without a second shadow. The ends of the car fall into the dark.',
    alt: 'The silver coupe from the rear three-quarter under one overhead spotlight in light haze, brake lights on, standing in a pool of light.',
  },
  rear: {
    id: 'rear', title: 'Tail lamps', lens: '85 mm',
    note: 'Dead behind, tail lamps lit. Two narrow strips find the haunches, one line crosses the rear glass, a soft cyc glow sits behind the roof, and the floor carries the red.',
    alt: 'The silver coupe from directly behind, its two red tail lamps lit and reflected on the dark floor, the roofline against a soft grey glow.',
  },
  silhouette: {
    id: 'silhouette', title: 'Outline', lens: '100 mm',
    note: 'Right profile, lit from behind, plus one low kick that finds the front wheel. The car is its outline against the cyc.',
    alt: 'The coupe in right profile, nose to the right, as a dark shape against a pale horizon glow: a thin rim of light along the roofline, the tail and the nose, and a faint edge on the front wheel.',
  },
  mirror: {
    id: 'mirror', title: 'Mirror', lens: '100 mm / f2.8',
    note: 'One strip draws the mirror and the shoulder below it, and a warm rim from behind lifts the mirror cap. The door falls out of focus.',
    alt: 'Close-up of the silver side mirror, a thin highlight along its top edge and the out-of-focus shoulder behind it.',
  },
  lamp: {
    id: 'lamp', title: 'Lamp line', lens: '100 mm / f2.8',
    note: 'The lamp’s own emission plus the compositor’s bloom. One strip picks out the hood edge.',
    alt: 'Close-up of the lit headlamp: a thin glowing line in the silver front fender, the hood fading into the dark above it.',
  },
} satisfies Record<string, CampaignFrame>

/** 16:9 plates ship at 2560 and 1280 px wide; the 4:5 portraits at 1280 × 1600. */
export const plateSources = (id: string) => ({
  src: tfImage(`campaign-${id}-1280`),
  srcSet: `${tfImage(`campaign-${id}-1280`)} 1280w, ${tfImage(`campaign-${id}`)} 2560w`,
})

export const campaignLoop = {
  src: withBase('videos/true-form-loop.mp4'),
  poster: tfImage('campaign-loop-poster'),
  title: 'Orbit',
  lens: '55 mm / 8 s',
  note: 'Seamless loop. Two strips orbit the car once while a roof scrim and a rim hold still; the car and the camera never move.',
  label: 'Eight-second loop: two strip lights circle the parked silver coupe in the dark studio, and their reflections slide along its body.',
}
