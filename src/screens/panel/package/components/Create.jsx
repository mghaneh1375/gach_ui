import {CommonButton, CommonWebBox, PhoneView, MyView} from '@/styles';
import JustBottomBorderTextInput from '@/styles/common/JustBottomBorderTextInput.jsx';
import commonTranslator from '@/translator/common';
import Translate from '../translate';
import React, {useState} from 'react';
import {changeText} from '@/services/utility';
import JustBottomBorderSelect from '@/styles/common/JustBottomBorderSelect.jsx';
import {createPackage, editPackage} from './utility';
function Create(props) {
  const [title, setTitle] = useState(
    props.package !== undefined ? props.package.title : '',
  );
  const [priority, setPriority] = useState(
    props.package !== undefined ? props.package.priority : '',
  );
  const [minSelect, setMinSelect] = useState(
    props.package !== undefined ? props.package.minSelect : '',
  );
  const [desc, setDesc] = useState(
    props.package !== undefined ? props.package.description : '',
  );
  const [offPercent, setOffPercent] = useState(
    props.package !== undefined ? props.package.offPercent : '',
  );
  const [lesson, setLesson] = useState(
    props.package !== undefined && props.package.lesson !== undefined
      ? props.package.lesson.id
      : undefined,
  );
  const [grade, setGrade] = useState(
    props.package !== undefined ? props.package.grade.id : undefined,
  );
  const [lessons, setLessons] = useState();
  React.useEffect(() => {
    if (grade === undefined) return;
    setLessons(
      props.grades
        .find(elem => elem.id === grade)
        .lessons.map(elem => {
          return {
            id: elem.id,
            item: elem.name,
          };
        }),
    );
  }, [grade, props.grades]);
  return (
    <CommonWebBox
      header={commonTranslator.title}
      backBtn={true}
      onBackClick={() => props.setMode('list')}>
      <PhoneView
        style={{
          gap: 15,
        }}>
        <JustBottomBorderTextInput
          placeholder={commonTranslator.title}
          subText={commonTranslator.title}
          value={title}
          onChangeText={text => changeText(text, setTitle)}
        />
        <JustBottomBorderTextInput
          placeholder={commonTranslator.priority}
          subText={commonTranslator.priority}
          value={priority}
          justNum={true}
          onChangeText={text => changeText(text, setPriority)}
        />
        <JustBottomBorderTextInput
          placeholder={Translate.minSelect}
          subText={Translate.minSelect}
          value={minSelect}
          justNum={true}
          onChangeText={text => changeText(text, setMinSelect)}
        />
        <JustBottomBorderTextInput
          placeholder={Translate.mizanTakhfif}
          subText={Translate.mizanTakhfif}
          value={offPercent}
          justNum={true}
          onChangeText={text => changeText(text, setOffPercent)}
        />
        <JustBottomBorderSelect
          placeholder={commonTranslator.grade}
          subText={commonTranslator.grade}
          setter={setGrade}
          value={props.grades.find(elem => {
            return elem.id === grade;
          })}
          values={props.grades}
        />
        <JustBottomBorderSelect
          placeholder={commonTranslator.lesson}
          subText={commonTranslator.lesson}
          setter={setLesson}
          value={
            lessons !== undefined
              ? [
                  {
                    id: -1,
                    item: 'بدون درس',
                  },
                ]
                  .concat(lessons)
                  .find(elem => {
                    return elem.id === lesson;
                  })
              : ''
          }
          values={
            lessons !== undefined
              ? [
                  {
                    id: -1,
                    item: 'بدون درس',
                  },
                ].concat(lessons)
              : []
          }
        />
      </PhoneView>
      <MyView>
        <JustBottomBorderTextInput
          multiline={true}
          subText={commonTranslator.desc}
          placeholder={commonTranslator.desc}
          value={desc}
          onChangeText={text => changeText(text, setDesc)}
        />
        <CommonButton
          onPress={async () => {
            props.setLoading(true);
            let res;
            const data = {
              title: title,
              description: desc,
              gradeId: grade,
              lessonId: lesson === -1 ? undefined : lesson,
              minSelect: minSelect,
              offPercent: offPercent,
              priority: priority,
            };
            if (props.package !== undefined)
              res = await editPackage(props.package.id, props.token, data);
            else res = await createPackage(props.token, data);
            props.setLoading(false);
            if (res !== null) {
              const selectedGrade = props.grades.find(
                elem => elem.id === grade,
              );
              const selectedLesson =
                lesson === undefined
                  ? undefined
                  : lessons.find(elem => elem.id === lesson);
              props.afterFunc({
                title: title,
                description: desc,
                minSelect: minSelect,
                offPercent: offPercent,
                buyers: props.package !== undefined ? props.package.buyers : 0,
                quizzes:
                  props.package !== undefined ? props.package.quizzes : 0,
                grade: {
                  id: selectedGrade.id,
                  name: selectedGrade.item,
                },
                lesson:
                  selectedLesson === undefined
                    ? undefined
                    : {
                        id: selectedLesson.id,
                        name: selectedLesson.item,
                      },
                id: props.package !== undefined ? props.package.id : res,
              });
              props.setMode('list');
            }
          }}
          title={commonTranslator.confirm}
        />
      </MyView>
    </CommonWebBox>
  );
}
export default Create;
