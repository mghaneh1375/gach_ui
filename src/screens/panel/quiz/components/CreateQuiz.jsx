import React, {useState} from 'react';
import {CommonButton, CommonWebBox, EqualTwoTextInputs, MyView} from '@/styles';
import QuizAnswerSheetInfo from './create/QuizAnswerSheetInfo.jsx';
import QuizGeneralInfo from './create/QuizGeneralInfo.jsx';
import QuizRegistryInfo from './create/QuizRegistryInfo.jsx';
import QuizRunInfo from './create/QuizRunInfo.jsx';
import commonTranslator from '@/translator/common.js';
import translator from '../translator';
import {CallAPI} from './create/callAPI';
import {routes} from '@/api/apiRoutes';
import {dispatchQuizContext, quizContext} from './Context.jsx';
import {addFile, getTags, removeFile} from './utility';
import {useFilePicker} from 'use-file-picker';
import {showError, showSuccess} from '@/services/utility';
const CreateQuiz = props => {
  const useGlobalState = () => [
    React.useContext(quizContext),
    React.useContext(dispatchQuizContext),
  ];
  const [state, dispatch] = useGlobalState();
  const backToList = React.useCallback(() => {
    props.setMode('list');
  }, [props.setMode]);
  React.useEffect(() => {
    if (props.editMode === undefined || !props.editMode) return;
    if (state.selectedQuiz === undefined) {
      backToList();
      return;
    }
    setName(state.selectedQuiz.title);
    setPriority(state.selectedQuiz.priority);
    setDesc(state.selectedQuiz.description);
    setTags(state.selectedQuiz.tags);
    setKind(
      state.selectedQuiz.pdfQuiz ? 'regularWithPDF' : state.selectedQuiz.mode,
    );
    setCapacity(state.selectedQuiz.capacity);
    setLaunchMode(state.selectedQuiz.launchMode);
    setPrice(state.selectedQuiz.price);
    setRanking(state.selectedQuiz.topStudentsCount);
    setStart(state.selectedQuiz.start);
    setDescAfter(state.selectedQuiz.descAfter);
    setDescBefore(state.selectedQuiz.descBefore);
    setMinusMark(state.selectedQuiz.minusMark);
    setPermuteEn(state.selectedQuiz.permute);
    setBackEn(state.selectedQuiz.backEn);
    setIsQRNeeded(state.selectedQuiz.isQRNeeded);
    setIsUploadable(state.selectedQuiz.isUploadable);
    setIsRigstrable(state.selectedQuiz.isRegistrable);
    setEnd(state.selectedQuiz.end === undefined ? '' : state.selectedQuiz.end);
    setStartRegistry(state.selectedQuiz.startRegistry);
    setEndRegistry(
      state.selectedQuiz.endRegistry === undefined
        ? ''
        : state.selectedQuiz.endRegistry,
    );
    setShowResultsAfterCorrection(
      state.selectedQuiz.showResultsAfterCorrection,
    );
    setShowResultsAfterCorrectionNotLoginUsers(
      state.selectedQuiz.showResultsAfterCorrectionNotLoginUsers,
    );
  }, [state.selectedQuiz, props.editMode, backToList]);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [kind, setKind] = useState();
  const [tags, setTags] = useState([]);
  const [isRigstrable, setIsRigstrable] = useState(true);
  const [isUploadable, setIsUploadable] = useState(true);
  const [isQRNeeded, setIsQRNeeded] = useState(false);
  const [len, setLen] = useState(props.editMode ? state.selectedQuiz?.len : '');
  const [lenMode, setLenMode] = useState(
    props.editMode ? state.selectedQuiz?.lenMode : 'question',
  );
  const [priority, setPriority] = useState();
  const [launchMode, setLaunchMode] = useState();
  const [start, setStart] = useState(props.editMode ? undefined : '');
  const [end, setEnd] = useState(props.editMode ? undefined : '');
  const [price, setPrice] = useState();
  const [ranking, setRanking] = useState();
  const [capacity, setCapacity] = useState();
  const [backEn, setBackEn] = useState(undefined);
  const [permuteEn, setPermuteEn] = useState(undefined);
  const [showResultsAfterCorrection, setShowResultsAfterCorrection] =
    useState(true);
  const [
    showResultsAfterCorrectionNotLoginUsers,
    setShowResultsAfterCorrectionNotLoginUsers,
  ] = useState(false);
  const [minusMark, setMinusMark] = useState(undefined);
  const [startRegistry, setStartRegistry] = useState(
    props.editMode ? undefined : '',
  );
  const [endRegistry, setEndRegistry] = useState(
    props.editMode ? undefined : '',
  );
  const [descBefore, setDescBefore] = useState(undefined);
  const [descAfter, setDescAfter] = useState(undefined);
  const [isWorking, setIsWorking] = useState(false);
  const [attaches, setAttaches] = useState(
    state.selectedQuiz === undefined ? [] : state.selectedQuiz.attaches,
  );
  const [openFileSelector, {filesContent, loading, errors, clear, remove}] =
    useFilePicker({
      maxFileSize: 6,
      accept: ['image/*'],
      readAs: 'DataURL',
      multiple: true,
    });
  const removeAttach = index => {
    remove(index);
  };
  const removeUploadedAttach = async filename => {
    props.setLoading(true);
    const res = await removeFile(props.token, filename, state.selectedQuiz.id);
    props.setLoading(false);
    if (res === null) return;
    const tmp = [];
    attaches.forEach(element => {
      if (element !== filename) tmp.push(element);
    });
    setAttaches(tmp);
    dispatch({
      selectedQuiz: {...state.selectedQuiz, attaches: tmp},
      needUpdate: true,
    });
  };
  React.useEffect(() => {
    if (isWorking || state.tags !== undefined) return;
    setIsWorking(true);
    props.setLoading(true);
    Promise.all([getTags()]).then(res => {
      props.setLoading(false);
      if (res[0] !== undefined)
        dispatch({
          tags: res[0].map(elem => {
            return {
              id: elem,
              name: elem,
            };
          }),
        });
      setIsWorking(false);
    });
  }, [props, dispatch, state.tags, isWorking]);
  const submitting = React.useRef(false);
  const submit = async () => {
    if (submitting.current) return;
    let data = {};
    if (kind === 'tashrihi') {
      data = {
        title: name,
        description: desc,
        tags: tags,
        showResultsAfterCorrection: showResultsAfterCorrection,
        showResultsAfterCorrectionNotLoginUsers:
          showResultsAfterCorrectionNotLoginUsers,
        descAfter: descAfter,
        desc: descBefore,
        isRegistrable: isRigstrable,
        isUploadable: isUploadable,
        kind: kind,
        priority: priority,
        isQRNeeded: isQRNeeded,
      };
      if (endRegistry !== undefined) data.endRegistry = endRegistry;
      if (startRegistry !== undefined) data.startRegistry = startRegistry;
      if (start !== undefined) data.start = start;
      if (end !== undefined) data.end = end;
      if (price !== undefined) data.price = price;
      if (len !== undefined) data.duration = len;
      if (capacity !== undefined) data.capacity = capacity;
      if (backEn !== undefined) data.backEn = backEn;
      if (ranking !== undefined) data.topStudentsCount = ranking;
    } else {
      data = {
        title: name,
        description: desc,
        start: start,
        end: end,
        startRegistry: startRegistry,
        duration: len,
        launchMode: launchMode,
        tags: tags,
        price: price,
        priority: priority,
        capacity: capacity,
        minusMark: minusMark,
        showResultsAfterCorrection: showResultsAfterCorrection,
        showResultsAfterCorrectionNotLoginUsers:
          showResultsAfterCorrectionNotLoginUsers,
        topStudentsCount: ranking,
        descAfter: descAfter,
        desc: descBefore,
      };
      if (endRegistry !== undefined) data.endRegistry = endRegistry;
      if (kind !== 'regulatWithPDF') {
        data.permute = permuteEn;
        data.backEn = backEn;
        data.kind = kind;
      }
    }
    submitting.current = true;
    props.setLoading(true);
    try {
    const result = await CallAPI(
      data,
      props.editMode
        ? routes.editQuiz + props.quizGeneralMode + '/' + state.selectedQuiz.id
        : routes.createQuiz + props.quizGeneralMode,
      props.token,
      props.quizGeneralMode,
      kind !== undefined && kind === 'tashrihi' ? 'tashrihi' : undefined,
    );
    if (result != null) {
      const quizId = props.editMode ? state.selectedQuiz.id : result.id;
      if (filesContent.length > 0) {
        const files = [];
        for (let i = 0; i < filesContent.length; i++) {
          const fileRes = await addFile(
            props.token,
            filesContent[i],
            quizId,
            'irysc',
          );
          if (fileRes !== null && fileRes !== undefined) files.push(fileRes);
        }
        if (props.editMode) data.attaches = [...(state.selectedQuiz.attaches || []), ...files];
        else result.attaches = files;
        props.setLoading(false);
      } else {
        if (props.editMode) data.attaches = state.selectedQuiz.attaches;
        props.setLoading(false);
      }
      if (props.editMode) {
        data.id = state.selectedQuiz.id;
        dispatch({
          savedQuiz: {...state.selectedQuiz, ...result, attaches: data.attaches ?? result.attaches},
        });
      } else {
        dispatch(current => ({quizzes: [result, ...(current.quizzes || [])]}));
      }
      showSuccess();
      backToList();
    } else props.setLoading(false);
    } catch (failure) {
      showError(commonTranslator.opErr);
    } finally {
      submitting.current = false;
      props.setLoading(false);
    }
  };
  return (
    <MyView>
      <CommonWebBox
        header={translator.generalInfo}
        backBtn={true}
        onBackClick={() => props.setMode('list')}
        child={
          <QuizGeneralInfo
            name={name}
            setName={setName}
            kind={kind}
            setKind={setKind}
            tags={tags}
            setTags={setTags}
            desc={desc}
            setDesc={setDesc}
            priority={priority}
            setPriority={setPriority}
          />
        }
      />
      <CommonWebBox
        header={translator.runInfo}
        child={
          <QuizRunInfo
            quizGeneralMode={props.quizGeneralMode}
            start={start}
            end={end}
            kind={kind}
            setStart={setStart}
            setEnd={setEnd}
            lenMode={lenMode}
            setLenMode={setLenMode}
            len={len}
            setLen={setLen}
            isQRNeeded={isQRNeeded}
            setIsQRNeeded={setIsQRNeeded}
            isUploadable={isUploadable}
            setIsUploadable={setIsUploadable}
            isRigstrable={isRigstrable}
            setIsRigstrable={setIsRigstrable}
            setLaunchMode={setLaunchMode}
            launchMode={launchMode}
            backEn={backEn}
            setBackEn={setBackEn}
            permuteEn={permuteEn}
            setPermuteEn={setPermuteEn}
            minusMark={minusMark}
            setMinusMark={setMinusMark}
            showResultsAfterCorrectionNotLoginUsers={
              showResultsAfterCorrectionNotLoginUsers
            }
            setShowResultsAfterCorrectionNotLoginUsers={
              setShowResultsAfterCorrectionNotLoginUsers
            }
            showResultsAfterCorrection={showResultsAfterCorrection}
            setShowResultsAfterCorrection={setShowResultsAfterCorrection}
          />
        }
      />
      {isRigstrable && (
        <CommonWebBox
          header={translator.registryInfo}
          child={
            <QuizRegistryInfo
              start={startRegistry}
              end={endRegistry}
              setStart={setStartRegistry}
              setEnd={setEndRegistry}
              quizGeneralMode={props.quizGeneralMode}
              price={price}
              setPrice={setPrice}
              ranking={ranking}
              setRanking={setRanking}
              capacity={capacity}
              setCapacity={setCapacity}
            />
          }
        />
      )}

      <CommonWebBox
        header={translator.answerSheetInfo}
        child={
          <QuizAnswerSheetInfo
            descBefore={descBefore}
            setDescBefore={setDescBefore}
            descAfter={descAfter}
            setDescAfter={setDescAfter}
            setLoading={props.setLoading}
            token={props.token}
            navigator={props.navigator}
            openFileSelector={openFileSelector}
            filesContent={filesContent}
            removeAttach={removeAttach}
            removeUploadedAttach={removeUploadedAttach}
            attaches={attaches}
          />
        }
      />

      <EqualTwoTextInputs>
        <CommonButton
          onPress={() => props.setMode('list')}
          title={commonTranslator.cancel}
        />
        {props.canEdit && (
          <CommonButton
            onPress={() => submit()}
            theme={'dark'}
            title={commonTranslator.confirmChanges}
          />
        )}
      </EqualTwoTextInputs>
    </MyView>
  );
};
export default CreateQuiz;
