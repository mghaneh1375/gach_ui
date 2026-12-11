import React from 'react';

const defaultGlobalState = {
  tags: undefined,
  authors: undefined,
  selectedVideo: undefined,
};
export const videoContext = React.createContext(defaultGlobalState);
export const dispatchVideoContext = React.createContext(undefined);

export const VideoProvider = ({children}) => {
  const [state, dispatch] = React.useReducer(
    (state, newValue) => ({...state, ...newValue}),
    defaultGlobalState,
  );

  return (
    <videoContext.Provider value={state}>
      <dispatchVideoContext.Provider value={dispatch}>
        {children}
      </dispatchVideoContext.Provider>
    </videoContext.Provider>
  );
};
