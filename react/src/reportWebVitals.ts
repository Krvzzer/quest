
import {
  onCLS,
  onFCP,
  onINP,
  onLCP,
  onTTFB,
} from 'web-vitals'

function report(metric: {
  name: string
  value: number
  rating: string
}) {
  console.info('[Nippon Quest Web Vitals]', {
    metric: metric.name,
    value: metric.value,
    rating: metric.rating,
  })
}

export function reportWebVitals() {
  if (import.meta.env.DEV) {
    onCLS(report)
    onFCP(report)
    onINP(report)
    onLCP(report)
    onTTFB(report)
  }
}
