import {
  CommonWebBox,
  EqualTwoTextInputs,
  MyView,
  PhoneView,
  SimpleText,
} from '@/styles';
import {FontIcon} from '@/styles/common/FontIcon.jsx';
import vars from '@/styles/root';
import {
  styleFontSize25,
  styleFontSize30,
  styleJustifyContentCenter,
  styleMarginRight,
  styleSubText,
} from './style';
function DashboardCard({
  theme,
  text,
  background,
  subtext,
  borderRight,
  btnColor,
  padding,
  icon,
  onPress,
  width,
  fontSize,
  subFontSize,
  multiline,
}) {
  return (
    <CommonWebBox
      width={width || 250}
      childStyle={{
        borderColor: theme,
        padding: padding !== undefined ? padding : '10px',
        borderRightWidth: borderRight ? 18 : 0,
        height: '100%',
        justifyContent: 'space-between',
      }}
      style={{
        ...styleJustifyContentCenter,
        backgroundColor: background ? background : 'white',
      }}>
      <PhoneView
        style={{
          justifyContent: 'space-between',
        }}>
        <SimpleText
          // fontSize={fontSize !== undefined ? fontSize : 25}
          style={{
            ...styleFontSize25,
            ...styleMarginRight,
            ...{
              color: background ? vars.WHITE : vars.DARK_BLUE,
              width: 'max-content',
              fontSize: fontSize ? fontSize : 22,
            },
          }}
          text={text}
        />
        {!btnColor && (!multiline || !multiline) && (
          <SimpleText
            style={{
              ...styleFontSize25,
              ...{
                color: vars.WHITE,
                width: 'max-content',
              },
            }}
            text={subtext}
          />
        )}
      </PhoneView>
      {icon && (
        <MyView>
          <EqualTwoTextInputs
            style={{
              alignItems: 'end',
            }}>
            <SimpleText
              style={
                subFontSize
                  ? {
                      ...{
                        fontSize: subFontSize,
                      },
                      ...styleSubText,
                      color: background ? vars.WHITE : vars.DARK_BLUE,
                    }
                  : {
                      ...styleFontSize30,
                      ...styleSubText,
                      color: background ? vars.WHITE : vars.DARK_BLUE,
                    }
              }
              text={subtext}
            />
            <FontIcon
              onPress={onPress}
              theme={'rect'}
              back={btnColor}
              icon={icon}
            />
          </EqualTwoTextInputs>
        </MyView>
      )}
      {!icon && multiline && subtext && (
        <SimpleText
          style={
            subFontSize
              ? {
                  ...{
                    fontSize: subFontSize,
                  },
                  ...styleSubText,
                }
              : {
                  ...styleFontSize30,
                  ...styleSubText,
                }
          }
          text={subtext}
        />
      )}
    </CommonWebBox>
  );
}
export default DashboardCard;
