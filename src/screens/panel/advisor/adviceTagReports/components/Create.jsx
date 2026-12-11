import React, {useMemo, useState} from 'react';
import {generalRequest} from '@/api/utility.js';
import {routes} from '@/api/apiRoutes';
import {CommonButton, CommonWebBox, PhoneView} from '@/styles';
import JustBottomBorderTextInput from '@/styles/common/JustBottomBorderTextInput.jsx';
import JustBottomBorderSelect from '@/styles/common/JustBottomBorderSelect.jsx';
import commonTranslator from '@/translator/common.js';
import {showSuccess, trueFalseValues} from '@/services/utility';
import {styles} from '@/styles/common/styles.js';
import {
  adviceTagReportContext,
  dispatchAdviceTagReportContext,
} from './Context.jsx';
function Create(props) {
  const teachReportTagMode = useMemo(() => {
    return [
      {
        item: 'گزارش مشکل توسط دانش آموز',
        id: 'USER',
      },
      {
        item: 'گزارش مشکل توسط دبیر',
        id: 'TEACHER',
      },
    ];
  }, []);
  const useGlobalState = () => [
    React.useContext(adviceTagReportContext),
    React.useContext(dispatchAdviceTagReportContext),
  ];
  const [state, dispatch] = useGlobalState();
  const [title, setTitle] = useState();
  const [priority, setPriority] = useState();
  const [visibility, setVisibility] = useState();
  const [mode, setMode] = useState();
  const createData = React.useCallback(() => {
    props.setLoading(true);
    Promise.all([
      generalRequest(
        routes.createAdviceTagsReport,
        'post',
        {
          label: title,
          priority: priority,
          visibility: visibility,
          mode: mode,
        },
        'id',
        props.token,
      ),
    ]).then(res => {
      props.setLoading(false);
      if (res[0] === null) {
        props.navigate('/');
        return;
      }
      if (res[0]) {
        const tmp = state.tags;
        tmp.push({
          id: res[0],
          label: title,
          priority: priority,
          visibility: visibility,
          mode: mode,
          unseenReportsCount: 0,
        });
        dispatch({
          tags: tmp,
        });
        props.setMode('list');
        showSuccess();
      }
    });
  }, [props, title, priority, mode, visibility, dispatch, state.tags]);

  const editData = React.useCallback(() => {
    props.setLoading(true);
    Promise.all([
      generalRequest(
        routes.editAdviceTagsReport + state.selectedTag.id,
        'put',
        {
          label: title,
          priority: priority,
          visibility: visibility,
          mode: mode,
        },
        undefined,
        props.token,
      ),
    ]).then(res => {
      props.setLoading(false);
      if (res[0] === null) {
        props.navigate('/');
        return;
      }
      if (res[0]) {
        state.selectedTag.label = title;
        state.selectedTag.priority = priority;
        state.selectedTag.visibility = visibility;
        state.selectedTag.mode = mode;
        dispatch({
          selectedTag: state.selectedTag,
          needUpdate: true,
        });
        showSuccess();
        props.setMode('list');
      }
    });
  }, [props, title, priority, visibility, mode, dispatch, state.selectedTag]);
  React.useEffect(() => {
    if (props.isInEditMode && state.selectedTag !== undefined) {
      setTitle(state.selectedTag.label);
      setPriority(state.selectedTag.priority);
      setVisibility(state.selectedTag.visibility);
      setMode(state.selectedTag.mode);
    }
  }, [props.isInEditMode, state.selectedTag]);
  return (
    <CommonWebBox
      header={commonTranslator.add}
      backBtn={true}
      onBackClick={() => props.setMode('list')}>
      <PhoneView
        style={{
          ...styles.gap10,
        }}>
        <JustBottomBorderTextInput
          placehoder={commonTranslator.title}
          subText={commonTranslator.title}
          value={title}
          onChangeText={e => setTitle(e)}
        />
        <JustBottomBorderTextInput
          placehoder={commonTranslator.priority}
          subText={commonTranslator.priority}
          justNum={true}
          value={priority}
          onChangeText={e => setPriority(e)}
        />
        <JustBottomBorderSelect
          values={trueFalseValues}
          value={
            visibility === undefined
              ? {}
              : trueFalseValues.filter(element => {
                  return element.id === visibility;
                })[0]
          }
          setter={setVisibility}
          subText={commonTranslator.visibility}
          placeholder={commonTranslator.visibility}
        />
        <JustBottomBorderSelect
          values={teachReportTagMode}
          value={
            mode === undefined
              ? {}
              : teachReportTagMode.filter(element => {
                  return element.id === mode;
                })[0]
          }
          setter={setMode}
          subText={'گزارش خرابی توسط کدامیک'}
          placeholder={'گزارش خرابی توسط کدامیک'}
        />
      </PhoneView>
      <CommonButton
        title={commonTranslator.confirm}
        onPress={() => (props.isInEditMode ? editData() : createData())}
      />
    </CommonWebBox>
  );
}
export default Create;
