import React from 'react';
import {
  CommonButton,
  CommonWebBox,
  PhoneView,
  SimpleText,
  MyView,
} from '@/styles';
import Translate from '../../translate';
import {
  styleFontSize11,
  styleFontSize13,
  styleFontSize17,
  styleItem,
  styleItemsGrandParent,
  styleItemsParent,
} from '../../card/style';
import commonTranslator from '@/translator/common';
import {dispatchQuizzesContext} from './Utility.jsx';
import {styles} from '@/styles/common/styles';
import {FontIcon} from '@/styles/common/FontIcon.jsx';
import {faQuestion} from '@fortawesome/free-solid-svg-icons';
import {getDevice} from '@/services/utility';
function Info(props) {
  const useGlobalState = () => [React.useContext(dispatchQuizzesContext)];
  const [dispatch] = useGlobalState();
  const isInPhone = getDevice().indexOf('WebPort') !== -1;
  return (
    <CommonWebBox
      header={props.package.title}
      onBackClick={() => props.setMode('list')}
      backBtn={true}>
      <MyView
        style={{
          marginTop: 20,
        }}>
        <SimpleText
          style={{
            ...styleFontSize13,
            ...styles.BlueBold,
          }}
          text={commonTranslator.grade + ' : ' + props.package.grade.name}
        />
        {props.package.lesson !== undefined && (
          <SimpleText
            style={{
              ...styleFontSize13,
              ...styles.BlueBold,
            }}
            text={commonTranslator.lesson + ' : ' + props.package.lesson.name}
          />
        )}
        <MyView
          style={{
            ...styleItemsGrandParent,
          }}>
          <PhoneView
            style={{
              ...styleItemsParent,
            }}>
            <PhoneView
              style={{
                ...styleItem,
              }}>
              <FontIcon
                kind={'small'}
                icon={faQuestion}
                parentStyle={{
                  marginLeft: 5,
                }}
              />
              {!isInPhone && (
                <MyView>
                  <SimpleText
                    style={{
                      ...styleFontSize11,
                      ...styles.BlueBold,
                    }}
                    text={Translate.quizCount}
                  />
                  <SimpleText
                    style={{
                      ...styleFontSize17,
                      ...styles.alignSelfCenter,
                      ...styles.BlueBold,
                    }}
                    text={props.package.quizzes}
                  />
                </MyView>
              )}
              {isInPhone && (
                <PhoneView>
                  <SimpleText
                    style={{
                      ...styleFontSize11,
                      ...styles.BlueBold,
                    }}
                    text={Translate.quizCount}
                  />
                  <SimpleText
                    style={{
                      ...styleFontSize13,
                      ...styles.BlueBold,
                    }}
                    text={props.package.quizzes}
                  />
                </PhoneView>
              )}
            </PhoneView>

            <PhoneView
              style={{
                ...styleItem,
              }}>
              <FontIcon
                kind={'small'}
                icon={faQuestion}
                parentStyle={{
                  marginLeft: 5,
                }}
              />

              {!isInPhone && (
                <MyView>
                  <SimpleText
                    style={{
                      ...styleFontSize11,
                      ...styles.BlueBold,
                    }}
                    text={Translate.minSelect}
                  />
                  <SimpleText
                    style={{
                      ...styleFontSize17,
                      ...styles.alignSelfCenter,
                      ...styles.BlueBold,
                    }}
                    text={props.package.minSelect}
                  />
                </MyView>
              )}

              {isInPhone && (
                <PhoneView>
                  <SimpleText
                    style={{
                      ...styleFontSize11,
                      ...styles.BlueBold,
                    }}
                    text={Translate.minSelect}
                  />
                  <SimpleText
                    style={{
                      ...styleFontSize13,
                      ...styles.BlueBold,
                    }}
                    text={props.package.minSelect}
                  />
                </PhoneView>
              )}
            </PhoneView>

            <PhoneView
              style={{
                ...styleItem,
              }}>
              <FontIcon
                kind={'small'}
                icon={faQuestion}
                parentStyle={{
                  marginLeft: 5,
                }}
              />
              {!isInPhone && (
                <MyView>
                  <SimpleText
                    style={{
                      ...styleFontSize11,
                      ...styles.BlueBold,
                    }}
                    text={Translate.mizanTakhfif}
                  />
                  <SimpleText
                    style={{
                      ...styleFontSize17,
                      ...styles.alignSelfCenter,
                      ...styles.BlueBold,
                    }}
                    text={props.package.offPercent + ' درصد '}
                  />
                </MyView>
              )}
              {isInPhone && (
                <PhoneView>
                  <SimpleText
                    style={{
                      ...styleFontSize11,
                      ...styles.BlueBold,
                    }}
                    text={Translate.mizanTakhfif}
                  />
                  <SimpleText
                    style={{
                      ...styleFontSize13,
                      ...styles.BlueBold,
                    }}
                    text={props.package.offPercent + ' درصد '}
                  />
                </PhoneView>
              )}
            </PhoneView>

            {props.isAdmin && (
              <PhoneView
                style={{
                  ...styleItem,
                }}>
                <FontIcon
                  kind={'small'}
                  icon={faQuestion}
                  parentStyle={{
                    marginLeft: 5,
                  }}
                />
                <MyView>
                  <SimpleText
                    style={{
                      ...styleFontSize11,
                      ...styles.BlueBold,
                    }}
                    text={Translate.buyersCount}
                  />
                  <SimpleText
                    style={{
                      ...styleFontSize17,
                      ...styles.alignSelfCenter,
                      ...styles.BlueBold,
                    }}
                    text={props.package.buyers}
                  />
                </MyView>
              </PhoneView>
            )}
          </PhoneView>

          {props.package.description !== undefined &&
            props.package.description !== '' && (
              <SimpleText
                style={{
                  marginTop: 20,
                }}
                text={props.package.description}
              />
            )}
        </MyView>

        {props.isAdmin && (
          <PhoneView
            style={{
              justifyContent: 'end',
            }}>
            <CommonButton
              title={Translate.addQuiz}
              theme={'dark'}
              onPress={() =>
                dispatch({
                  selectingQuiz: true,
                  showIryscQuizzes: true,
                })
              }
            />
            <CommonButton
              title={Translate.addOpenQuiz}
              onPress={() =>
                dispatch({
                  selectingQuiz: true,
                  showIryscQuizzes: false,
                })
              }
            />
          </PhoneView>
        )}
      </MyView>
    </CommonWebBox>
  );
}
export default Info;
