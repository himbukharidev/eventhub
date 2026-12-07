import { useEffect, useState } from 'react'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

export function useTypewriter(
  words,
  { typeSpeed = 85, deleteSpeed = 38, hold = 1700 } = {},
) {
  const reducedMotion = usePrefersReducedMotion()
  const [index, setIndex] = useState(0)
  const [text, setText] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (!words.length || reducedMotion) return undefined

    const word = words[index % words.length]
    let timer

    if (!deleting && text === word) {
      timer = setTimeout(() => setDeleting(true), hold)
    } else if (deleting && text === '') {
      timer = setTimeout(() => {
        setDeleting(false)
        setIndex((current) => (current + 1) % words.length)
      }, 20)
    } else {
      timer = setTimeout(
        () => {
          setText(word.slice(0, text.length + (deleting ? -1 : 1)))
        },
        deleting ? deleteSpeed : typeSpeed,
      )
    }

    return () => clearTimeout(timer)
  }, [words, index, text, deleting, typeSpeed, deleteSpeed, hold, reducedMotion])

  return { text: reducedMotion ? (words[0] ?? '') : text, index }
}
