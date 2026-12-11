import {BASE_URL, COMMON_HEADER_AUTH} from '@/api/utility';
import axios from 'axios';
import React, {useEffect, useState} from 'react';

export default function QuestionImage({path, token, alt, onReady}) {
  const [state, setState] = useState({});
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    let objectUrl;
    const controller = new window.AbortController();
    setState({path});
    axios({
      baseURL: BASE_URL,
      url: path,
      method: 'get',
      headers: COMMON_HEADER_AUTH(token),
      responseType: 'blob',
      signal: controller.signal,
    })
      .then(response => {
        if (!active) return;
        objectUrl = URL.createObjectURL(response.data);
        setState({path, url: objectUrl});
      })
      .catch(() => {
        if (active) setState({path, error: true});
      });
    return () => {
      active = false;
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [path, token, retry]);
  if (state.path === path && state.error)
    return (
      <div role="alert">
        تصویر سؤال دریافت نشد.
        <button type="button" onClick={() => setRetry(value => value + 1)}>
          تلاش دوباره
        </button>
      </div>
    );
  if (state.path !== path || !state.url)
    return <p role="status">در حال دریافت تصویر سؤال…</p>;
  return (
    <img
      src={state.url}
      alt={alt}
      onLoad={onReady}
      onError={() => setState({path, error: true})}
      style={{
        display: 'block',
        maxWidth: '100%',
        height: 'auto',
        margin: '12px auto',
        backgroundColor: '#fff',
      }}
    />
  );
}
