import { useEffect, useState } from 'react';

// Download and decode one image. A broken path must not block the page.
const load = (src) => {
  const img = new Image();
  img.src = src;
  return img.decode().catch(() => {});
};

// true once every image is ready, or after `timeout` ms on a very slow network
export default function useImagesReady(sources, start = true, timeout = 8000) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!start) return;

    let alive = true;
    const done = () => alive && setReady(true);
    const timer = setTimeout(done, timeout);
    Promise.all(sources.map(load)).then(done);

    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [sources, start, timeout]);

  return ready;
}
