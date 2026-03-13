import homeLoopTrack from '../music_assets/loop1.mp3'
import backspinSample from '../music_assets/backspin.wav'
import scratchSampleOne from '../music_assets/scratch1.wav'

export type NavItem = {
  label: string
  to: string
}

export type StatItem = {
  value: string
  label: string
}

export type ServiceCard = {
  title: string
  description: string
  detail: string
}

export type MixEntry = {
  title: string
  runtime: string
  atmosphere: string
  description: string
  tracklistHint: string
  soundCloudUrl: string
  soundCloudEmbed: string
}

export type ShowEntry = {
  date: string
  city: string
  venue: string
  note: string
  phase: string
  billing?: string
}

export const bookingEmail = 'elkn515@gmail.com'
export const bookingInstagramNote = 'Instagram DMs open for booking too'
export const artistSoundCloudUrl = 'https://soundcloud.com/casabonita_music'

export const navigation: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Mixes', to: '/mixes' },
  { label: 'Shows', to: '/shows' },
  { label: 'Scratcher', to: '/scratcher' },
  { label: 'Contact', to: '/contact' },
]

export const brandStats: StatItem[] = [
  { value: 'Des Moines', label: 'home base, local rooms first' },
  { value: 'House + Latin house', label: 'the core lane all night' },
  { value: '7 dates', label: 'spring 2026 already on the books' },
]

export const serviceCards: ServiceCard[] = [
  {
    title: 'Club Nights',
    description: 'House and Latin house that starts slick and ends sweaty.',
    detail: 'For rooms that want the floor locked in, not background music.',
  },
  {
    title: 'Brand Events',
    description: 'Clean enough for camera flash, heavy enough for the dance floor.',
    detail: 'Best for launches, fashion rooms, and nightlife crossovers that still want a real set.',
  },
  {
    title: 'Private Sets',
    description: 'A darker, warmer set built around whoever is actually in the room.',
    detail: 'For birthdays, loft parties, and invite-only nights that want more than aux cord energy.',
  },
]

export const featuredMixes: MixEntry[] = [
  {
    title: 'BODYTALK mix 2025',
    runtime: 'Live on SoundCloud',
    atmosphere: 'House pressure, after-hours polish, and a darker club glide.',
    description:
      'The first live featured upload now on the Casa Bonita SoundCloud. It carries the same sharp room-reading energy as the site itself: sleek transitions, nightlife lift, and real movement instead of filler.',
    tracklistHint: 'Published upload from Casa Bonita Music.',
    soundCloudUrl: 'https://soundcloud.com/casabonita_music/bodytalk-mix-2025',
    soundCloudEmbed:
      'https://w.soundcloud.com/player/?visual=true&url=https%3A%2F%2Fapi.soundcloud.com%2Ftracks%2F2237058428&show_artwork=true',
  },
  {
    title: 'CasaBonita Live Mix',
    runtime: 'Live on SoundCloud',
    atmosphere: 'Live-room energy with house drive, Latin swing, and late-set bite.',
    description:
      'A real live mix from the room, already published on SoundCloud. This one leans further into the club lift and shows how Casa Bonita pushes energy once the floor is fully locked.',
    tracklistHint: 'Includes a full tracklist in the SoundCloud description.',
    soundCloudUrl: 'https://soundcloud.com/casabonita_music/casabonita-live-mix',
    soundCloudEmbed:
      'https://w.soundcloud.com/player/?visual=true&url=https%3A%2F%2Fapi.soundcloud.com%2Ftracks%2F2071026136&show_artwork=true',
  },
]

export const showPhases = [
  {
    title: 'Ignition',
    range: 'March 20 to March 25',
    description: 'Home-state rooms first: close-read crowds, intimate tension, immediate feedback.',
  },
  {
    title: 'Expansion',
    range: 'March 27 to April 4',
    description: 'Regional swing through Kansas City, St. Louis, and Minneapolis with broader rooms and harder lift.',
  },
  {
    title: 'Crescendo',
    range: 'April 10 to April 17',
    description: 'A wide-open jump to Great Falls before landing in Chicago for the run’s biggest silhouette.',
  },
]

export const shows: ShowEntry[] = [
  {
    date: '2026-03-20',
    city: 'Des Moines, IA',
    venue: 'Nightingale',
    note: 'Hometown ignition with a close-read crowd and a late glide path.',
    phase: 'Ignition',
  },
  {
    date: '2026-03-25',
    city: 'Ames, IA',
    venue: 'Lightsaber Party',
    note: 'A sharper, playful room built for contrast and left turns.',
    phase: 'Ignition',
    billing: 'with Pri Yon Joni',
  },
  {
    date: '2026-03-27',
    city: 'Kansas City, MO',
    venue: 'The Truman',
    note: 'Regional leap with a widescreen set arc and faster release points.',
    phase: 'Expansion',
  },
  {
    date: '2026-03-28',
    city: 'St. Louis, MO',
    venue: 'The Hawthorn',
    note: 'Back-to-back travel pressure turned into a sleek, late-slot silhouette.',
    phase: 'Expansion',
  },
  {
    date: '2026-04-04',
    city: 'Minneapolis, MN',
    venue: 'Varsity Theater',
    note: 'A larger theatrical room that rewards restraint before peak lift.',
    phase: 'Expansion',
  },
  {
    date: '2026-04-10',
    city: 'Great Falls, MT',
    venue: 'Venue TBA',
    note: 'An open-horizon date for a different kind of room and a harder edge.',
    phase: 'Crescendo',
  },
  {
    date: '2026-04-17',
    city: 'Chicago, IL',
    venue: 'House of Blues',
    note: 'Spring-run crescendo with the biggest stage language of the schedule.',
    phase: 'Crescendo',
  },
]

export const marqueeItems = [
  'Des Moines DJ',
  'House + Latin house',
  'Spring 2026 dates live',
  'Dark-room energy',
  'Casa Bonita Music',
  'Check availability',
]

export const brandAssets = {
  stageRed: '/assets/casa-bonita-stage-red.jpg',
  livePurple: '/assets/casa-bonita-live-purple.jpg',
  logo: '/assets/casa-bonita-logo.png',
  crowdSilhouette: '/assets/casa-bonita-crowd-silhouette.jpg',
  scratchBooth: '/assets/casa-bonita-scratcher-booth.jpg',
  bodytalkPoster: '/assets/casa-bonita-bodytalk-poster.jpg',
  platformPoster: '/assets/casa-bonita-platform-poster.jpg',
  homeLoop: homeLoopTrack,
  scratchAccent: scratchSampleOne,
  backspinAccent: backspinSample,
}
