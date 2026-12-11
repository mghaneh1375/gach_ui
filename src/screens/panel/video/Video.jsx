import {globalStateContext, dispatchStateContext} from '@/App.jsx';
import React, {useState} from 'react';
import List from './components/List.jsx';
import Create from './components/Create.jsx';
import {VideoProvider} from './components/Context.jsx';
import Stats from './components/Stats.jsx';

function Video() {
  const useGlobalState = () => [
    React.useContext(globalStateContext),
    React.useContext(dispatchStateContext),
  ];
  const [state, dispatch] = useGlobalState();
  const [mode, setMode] = useState('list');
  const setLoading = status => {
    dispatch({
      loading: status,
    });
  };

  return (
    <VideoProvider>
      {mode === 'list' && (
        <List setLoading={setLoading} token={state.token} setMode={setMode} />
      )}
      {mode === 'create' && (
        <Create
          updateMode={false}
          setLoading={setLoading}
          token={state.token}
          setMode={setMode}
        />
      )}
      {mode === 'edit' && (
        <Create
          updateMode={true}
          setLoading={setLoading}
          token={state.token}
          setMode={setMode}
        />
      )}
      {mode === 'stats' && (
        <Stats setLoading={setLoading} token={state.token} setMode={setMode} />
      )}
    </VideoProvider>
  );
}

export default Video;
