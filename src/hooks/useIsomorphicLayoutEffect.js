import { useEffect, useLayoutEffect } from 'react'

// useLayoutEffect in the browser (runs before paint, so no flash), useEffect on
// the server, where layout effects never run and React warns about them.
export default typeof window === 'undefined' ? useEffect : useLayoutEffect
