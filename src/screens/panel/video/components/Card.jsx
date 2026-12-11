import {
  CommonWebBox,
  EqualTwoTextInputs,
  MyView,
  PhoneView,
  SimpleFontIcon,
  SimpleText,
} from '@/styles';
import {styles} from '@/styles/common/styles';
import vars from '@/styles/root';
import {faThumbsDown, faThumbsUp} from '@fortawesome/free-solid-svg-icons';
import {useMediaQuery} from '@material-ui/core';
import React, {useState} from 'react';
import {Image} from 'react-native';

function Card({tutorial, isInPhone}) {
  const [img, setImg] = useState();

  React.useEffect(() => {
    setImg(tutorial.pic);
  }, [tutorial.pic]);
  const size600 = useMediaQuery('(max-width:600px)');

  return (
    <CommonWebBox width={size600 ? '100%' : isInPhone ? 320 : 350}>
      <MyView style={{position: 'relative', cursor: 'pointer'}}>
        <Image
          style={{
            width: '100%',
            height: 200,
          }}
          resizeMode="contain"
          source={img}
        />
      </MyView>
      <MyView
        style={{
          ...styles.gap10,
          ...{
            minHeight: 110,
          },
        }}>
        <PhoneView
          style={{
            marginLeft: 10,
            marginRight: 10,
            marginTop: -35,
            paddingRight: 10,
            borderRadius: 2,
            backgroundColor: vars.YELLOW_WHITE,
          }}>
          <h3
            style={{
              ...styles.bold,
              color: vars.DARK_BLUE,
              fontSize: '13px',
              marginTop: '8px',
              marginBottom: '8px',
            }}>
            {tutorial.title.length > 40
              ? tutorial.title.substr(0, 40) + '...'
              : tutorial.title}
          </h3>
        </PhoneView>

        <EqualTwoTextInputs
          style={{alignContent: 'center', alignItems: 'center'}}>
          {tutorial.author && (
            <PhoneView style={{gap: '5px'}}>
              <SimpleText
                style={{
                  ...styles.BlueBold,
                  cursor: 'pointer',
                }}
                text={tutorial.author.length > 1 ? `پدیدآورندگان:` : `پدیدآور:`}
              />
              {tutorial.author.map((author, index) => (
                <>
                  <SimpleText
                    key={index}
                    style={{
                      ...styles.BlueBold,
                      cursor: 'pointer',
                    }}
                    text={author}
                  />
                  {index < tutorial.author.length - 1 && (
                    <SimpleText text={'-'} />
                  )}
                </>
              ))}
            </PhoneView>
          )}

          {(tutorial?.likes ?? 0) + (tutorial?.disLikes ?? 0) > 0 && (
            <PhoneView
              style={{
                direction: 'ltr',
                alignContent: 'center',
                alignItems: 'center',
                gap: '5px',
              }}>
              <SimpleText text={tutorial.likes} />
              <SimpleFontIcon kind={'normal'} icon={faThumbsUp} />

              <SimpleText text={tutorial.disLikes} />
              <SimpleFontIcon kind={'normal'} icon={faThumbsDown} />
            </PhoneView>
          )}
        </EqualTwoTextInputs>

        <PhoneView style={{gap: '5px'}}>
          {tutorial.seen > 0 && (
            <>
              <SimpleText text={`${tutorial.seen} بازدید`} />
              <SimpleText text={'.'} />
            </>
          )}
          {tutorial.createdAgo && <SimpleText text={tutorial.createdAgo} />}
        </PhoneView>

        <PhoneView style={styles.gap10}>
          {tutorial.tags &&
            tutorial.tags.map((elem, index) => {
              return (
                <SimpleText color="success" key={index} text={'#' + elem} />
              );
            })}
          {tutorial.special && (
            <SimpleText color="success" text={'#مخصوص کاربران ویژه'} />
          )}
        </PhoneView>
      </MyView>
    </CommonWebBox>
  );
}
export default Card;
