import React, {useState} from 'react';
import {Image, Pressable} from 'react-native';
import {Rating} from 'react-native-ratings';
import {globalStateContext} from '../../../App.jsx';
import Circle from '@/components/web/Circle.jsx';
import {
  CommonButton,
  CommonWebBox,
  EqualTwoTextInputs,
  MyView,
  PhoneView,
  SimpleText,
} from '@/styles';
import {styles} from '@/styles/common/styles.js';
import vars from '@/styles/root';
import {formatPrice} from '@/services/utility.js';
import {
  faArrowLeft,
  faBook,
  faCalendarAlt,
  faSchool,
  faUser,
} from '@fortawesome/free-solid-svg-icons';
import QuizItemCard from '@/components/web/QuizItemCard.jsx';
import {FontIcon} from '@/styles/common/FontIcon.jsx';
import {LargePopUp} from '@/styles/common/PopUp.jsx';
import {useTheme} from 'styled-components';
function Card(props) {
  const useGlobalState = () => [React.useContext(globalStateContext)];
  const [state] = useGlobalState();
  const [pic, setPic] = useState();
  const isInApp =
    window.navigator.userAgent.toLowerCase().indexOf('android') !== -1;
  React.useEffect(() => {
    setPic(props.data.pic);
  }, [props.data.pic]);
  const [showConfirmationMessage, setShowConfirmationMessage] = useState(false);
  const theme = useTheme();

  return (
    <CommonWebBox
      style={{backgroundColor: theme.colors.background.modal}}
      childStyle={{minHeight: 590, justifyContent: 'space-between'}}
      width={400}>
      <MyView>
        <EqualTwoTextInputs
          style={{
            ...styles.justifyContentCenter,
            ...styles.paddingRight15,
            backgroundColor:
              theme.name === 'dark' ? theme.colors.error : vars.YELLOW_WHITE,
            borderRadius: 5,
            height: 40,
            marginRight: 0,
          }}>
          <SimpleText
            style={{
              color:
                theme.name === 'dark'
                  ? theme.colors.text.error
                  : theme.colors.text.base,
              ...styles.bold,
              ...styles.fontSize15,
              ...styles.alignSelfCenter,
            }}
            text={props.data.name}
          />

          <PhoneView
            style={{
              ...styles.positionAbsolute,
              top: -5,
              left: 15,
              ...styles.gap15,
            }}>
            <Circle
              width={70}
              text={`امتیاز: ${props.data.rate === 0 ? '-' : props.data.rate}`}
              color={theme.colors.text.warning}
              backgroundColor={theme.colors.warning}
            />
            {props.selected && (
              <PhoneView
                style={{
                  marginTop: 10,
                }}>
                <FontIcon
                  onPress={props.onBackClick}
                  theme="rect"
                  kind="normal"
                  icon={faArrowLeft}
                />
              </PhoneView>
            )}
          </PhoneView>
        </EqualTwoTextInputs>

        <MyView
          style={{
            ...styles.gap15,
          }}>
          <PhoneView
            style={{
              maxWidth: state.isInPhone ? '100%' : '520px',
              minWidth: state.isInPhone ? '100%' : '520px',
              flexDirection: state.isInPhone ? 'column' : 'row',
            }}>
            <Pressable
              onPress={() =>
                window.open(
                  '/teacher-public-profile/' + props.data.id,
                  '_blank',
                )
              }
              style={{
                border: state.isInPhone ? 'unset' : '4px solid',
                borderColor: vars.ORANGE,
                borderRadius: 7,
                width: state.isInPhone ? 100 : 148,
                height: state.isInPhone ? 100 : 148,
                marginTop: state.isInPhone ? 0 : 20,
              }}>
              <Image
                style={{
                  width: state.isInPhone ? 90 : 140,
                  height: state.isInPhone ? 90 : 140,
                  borderRadius: '50%',
                  objectFit: 'cover',
                  objectPosition: 'center',
                }}
                source={pic}
              />
            </Pressable>

            <MyView
              style={{
                paddingRight: 20,
                maxWidth: '350px',
                minWidth: '350px',
                ...styles.gap15,
                ...styles.marginTop20,
              }}>
              <MyView
                style={{
                  marginTop: -10,
                  ...styles.gap5,
                }}>
                <QuizItemCard
                  text={'تعداد دانش آموزان'}
                  val={props.data.stdCount + ' نفر'}
                  icon={faUser}
                  background={false}
                  iconFontSize={'normal'}
                  color={vars.YELLOW}
                  textFontSize={14}
                  valFontSize={14}
                  isBold={true}
                  isBoldValue={false}
                  maxWidth={350}
                />

                {props.data.age !== undefined && (
                  <QuizItemCard
                    text={'سن'}
                    val={props.data.age + ' سال'}
                    icon={faCalendarAlt}
                    background={false}
                    iconFontSize={'normal'}
                    color={vars.YELLOW}
                    textFontSize={14}
                    valFontSize={14}
                    isBold={true}
                    isBoldValue={false}
                    maxWidth={350}
                  />
                )}
                {props.data.form !== undefined && (
                  <>
                    <QuizItemCard
                      text={'مدارس همکار'}
                      val={props.data.form.workSchools}
                      icon={faSchool}
                      background={false}
                      iconFontSize={'normal'}
                      color={vars.YELLOW}
                      textFontSize={14}
                      valFontSize={14}
                      isBold={true}
                      isBoldValue={false}
                      maxWidth={200}
                    />

                    <QuizItemCard
                      text={'دروس تخصصی'}
                      val={props.data.form.workLessons}
                      icon={faBook}
                      background={false}
                      iconFontSize={'normal'}
                      color={vars.YELLOW}
                      textFontSize={14}
                      valFontSize={14}
                      isBold={true}
                      isBoldValue={false}
                      maxWidth={200}
                    />
                  </>
                )}
              </MyView>
            </MyView>
          </PhoneView>

          {(props.digest === undefined || !props.digest) && (
            <MyView
              style={{
                ...{
                  minHeight: 100,
                  maxHeight: 220,
                  justifyContent: 'space-between',
                  maxWidth: 'calc(100% - 30px)',
                },
              }}>
              {props.data.bio && (
                <MyView>
                  <SimpleText
                    style={{
                      color: theme.colors.text.base,
                      ...styles.bold,
                    }}
                    text={'درباره مشاور'}
                  />
                  {props.data.bio && (
                    <SimpleText
                      style={{
                        color: theme.colors.text.base,
                        ...styles.marginTop10,
                        maxHeight: 170,
                        overflow: 'hidden',
                      }}
                      text={props.data.bio}
                    />
                  )}
                </MyView>
              )}
              {props.data.videoLink && props.data.videoLink !== '' && (
                <MyView>
                  <a
                    style={{
                      fontFamily: 'IRANSans',
                    }}
                    target="_blank"
                    href={props.data.videoLink}>
                    معرفی ویدیویی
                  </a>
                </MyView>
              )}
            </MyView>
          )}
        </MyView>
      </MyView>

      <MyView>
        {props.data.tags && props.data.tags.length > 0 && (
          <>
            <SimpleText
              style={{
                color: theme.colors.success,
                ...styles.marginTop10,
              }}
              text={'تگ\u200cها'}
            />
            <PhoneView
              style={{
                ...styles.gap10,
              }}>
              {props.data.tags.map((e, index) => {
                return (
                  <SimpleText
                    key={index}
                    style={{
                      color: theme.colors.success,
                    }}
                    text={'#' + e}
                  />
                );
              })}
            </PhoneView>
          </>
        )}

        {!props.isMyAdvisor &&
          props.data.acceptStd &&
          !props.hasOpenRequest &&
          state.token !== undefined &&
          state.token !== null && (
            <PhoneView
              style={{
                justifyContent: 'end',
              }}>
              <CommonButton
                theme={'dark'}
                onPress={() => props.seeComments()}
                title={'نظرات'}
              />
              <CommonButton
                theme="primary"
                onPress={() => props.onSelect()}
                title={'مشاهده بیشتر'}
              />
            </PhoneView>
          )}
        {!state.token && (
          <EqualTwoTextInputs
            style={{
              ...styles.alignItemsCenter,
            }}>
            <SimpleText
              style={{
                color: theme.colors.error,
                fontSize: '11px',
                maxWidth: '200px',
              }}
              text="برای مشاهده برنامه‌های مشاوره یا نظرات کاربران و یا درخواست مشاوره
            لطفا ابتدا به سامانه ورود فرمایید"
            />
            <CommonButton
              theme="dark"
              onPress={() => props.navigate('/login')}
              title={'ورود به سامانه'}
            />
          </EqualTwoTextInputs>
        )}
        {props.isMyAdvisor &&
          (props.showMyAdvisor === undefined || props.showMyAdvisor) && (
            <PhoneView
              style={{
                justifyContent: 'end',
              }}>
              <CommonButton
                theme={'dark'}
                onPress={() => props.seeComments()}
                title={'نظرات'}
              />
              <CommonButton
                onPress={() => props.onSelect()}
                title={'مشاهده بیشتر'}
              />
              <SimpleText
                style={{
                  color: theme.colors.text.error,
                  ...styles.marginLeft15,
                  ...styles.alignSelfCenter,
                  ...styles.bold,
                  ...styles.cursor_pointer,
                  ...styles.fontSize15,
                }}
                onPress={() =>
                  isInApp
                    ? props.navigate('/myAdvisor')
                    : window.open('/myAdvisor')
                }
                text={'مشاور من - رفتن به پنل مشاوره'}
              />
            </PhoneView>
          )}

        {props.shouldPay !== undefined && (
          <>
            <SimpleText
              style={{
                color: theme.colors.text.base,
              }}
              text={'وضعیت: در انتظار پرداخت'}
            />

            <EqualTwoTextInputs>
              <SimpleText
                style={{
                  color: theme.colors.text.base,
                }}
                text={
                  'مبلغ مشاوره برای یک ماه: ' +
                  formatPrice(props.price) +
                  ' تومان'
                }
              />
              {props.offAmount !== undefined && (
                <SimpleText
                  style={{
                    color: theme.colors.text.base,
                  }}
                  text={
                    'تخفیف اعمال شده: ' +
                    formatPrice(props.offAmount) +
                    ' تومان'
                  }
                />
              )}
              <SimpleText
                style={{
                  color: theme.colors.text.base,
                }}
                text={
                  'مبلغ قابل کسر از حساب کاربری: ' +
                  formatPrice(props.userMoney) +
                  ' تومان'
                }
              />
              <SimpleText
                style={{
                  color: theme.colors.text.base,
                  ...styles.bold,
                  ...styles.fontSize17,
                }}
                text={
                  'مبلغ قابل پرداخت: ' + formatPrice(props.shouldPay) + ' تومان'
                }
              />
            </EqualTwoTextInputs>

            <PhoneView
              style={{
                ...styles.alignSelfEnd,
              }}>
              <CommonButton
                theme={'orangeRed'}
                onPress={() => setShowConfirmationMessage(true)}
                title={'انصراف از درخواست'}
              />

              <CommonButton
                onPress={() => props.onOffClick()}
                theme={'dark'}
                title="کد تخفیف"
              />
              <CommonButton
                onPress={() => props.onPay()}
                title={props.shouldPay > 100 ? 'پرداخت' : 'نهایی سازی'}
              />
            </PhoneView>
          </>
        )}
      </MyView>

      {showConfirmationMessage && (
        <LargePopUp
          toggleShowPopUp={() => setShowConfirmationMessage(false)}
          title={'آیا از حذف درخواست مشاوره خود اطمینان دارید؟'}
          btns={
            <CommonButton
              onPress={() => {
                props.onCancel();
                setShowConfirmationMessage(false);
              }}
              theme={'dark'}
              title={'بله، انصراف از درخواست'}
            />
          }
        />
      )}

      {props.setRate && (
        <MyView
          style={{
            marginTop: -50,
          }}>
          <PhoneView
            style={{
              ...styles.alignSelfEnd,
              ...styles.alignItemsCenter,
              ...styles.gap10,
              ...styles.marginLeft15,
            }}>
            <SimpleText
              style={{
                color: theme.colors.text.base,
              }}
              text={'امتیاز شما به مشاور'}
            />
            <Rating
              type="star"
              ratingCount={5}
              imageSize={30}
              fractions={0}
              tintColor={theme.colors.background.modal}
              onFinishRating={rating => props.setRate(rating)}
              style={{
                direction: 'ltr',
                cursor: 'pointer',
              }}
              startingValue={props.rate}
            />
          </PhoneView>

          <PhoneView
            style={{
              ...styles.alignSelfEnd,
            }}>
            {props.onRemove !== undefined && (
              <CommonButton
                theme={'orangeRed'}
                onPress={() => props.onRemove()}
                title={'حذف مشاور'}
              />
            )}
            {props.btn !== undefined && props.btn}
          </PhoneView>
        </MyView>
      )}

      {props.onCancel !== undefined && props.shouldPay === undefined && (
        <EqualTwoTextInputs>
          <SimpleText
            style={{
              color: theme.colors.text.base,
            }}
            text={'وضعیت: در حال بررسی توسط مشاور'}
          />
          <SimpleText
            style={{
              color: theme.colors.text.error,
              ...styles.cursor_pointer,
            }}
            onPress={() => setShowConfirmationMessage(true)}
            text={'انصراف از درخواست'}
          />
        </EqualTwoTextInputs>
      )}

      {}
    </CommonWebBox>
  );
}
export default Card;
