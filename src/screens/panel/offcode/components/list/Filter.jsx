import React, {useState} from 'react';
import {CommonButton, PhoneView, MyView, SimpleText} from '@/styles';
import JustBottomBorderSelect from '@/styles/common/JustBottomBorderSelect.jsx';
import translator from '../../translator';
import commonTranslator from '@/translator/common';
import {
  allTypeKeyVals,
  filter,
  usedKeyVals,
  allWithCodeKeyVals,
  expiredKeyVals,
} from '../utility';
import {allTrueFalseValues} from '@/services/utility';
import {
  faAngleDoubleDown,
  faAngleDoubleUp,
} from '@fortawesome/free-solid-svg-icons';
import {styles} from '@/styles/common/styles';
import {SimpleFontIcon} from '@/styles/common/FontIcon.jsx';
import JustBottomBorderDatePicker from '@/styles/common/JustBottomBorderDatePicker.jsx';
const Filter = props => {
  const [used, setUsed] = useState();
  const [type, setType] = useState();
  const [withCode, setWithCode] = useState();
  const [isPublic, setIsPublic] = useState();
  const [createdAt, setCreatedAt] = useState();
  const [expiredAt, setExpiredAt] = useState();
  const [usedAt, setUsedAt] = useState();
  const [createdAtEndLimit, setCreatedAtEndLimit] = useState();
  const [expiredAtEndLimit, setExpiredAtEndLimit] = useState();
  const [usedAtEndLimit, setUsedAtEndLimit] = useState();
  const [showProSearch, setShowProSearch] = useState(false);
  const [wantedIcon, setWantedIcon] = useState(faAngleDoubleDown);
  const [hasExpired, setHasExpired] = useState(false);
  const toggleShowProSearch = () => {
    if (showProSearch) setWantedIcon(faAngleDoubleDown);
    else setWantedIcon(faAngleDoubleUp);
    setShowProSearch(!showProSearch);
  };
  return (
    <MyView>
      <PhoneView
        style={{
          gap: 15,
        }}>
        <JustBottomBorderSelect
          setter={setUsed}
          values={usedKeyVals}
          value={usedKeyVals.find(elem => elem.id === used)}
          placeholder={translator.usedAndNotUsed}
          subText={translator.used}
        />
        <JustBottomBorderSelect
          setter={setType}
          values={allTypeKeyVals}
          value={allTypeKeyVals.find(elem => elem.id === type)}
          placeholder={translator.type}
          subText={translator.type}
        />
        <JustBottomBorderSelect
          setter={setHasExpired}
          values={expiredKeyVals}
          value={expiredKeyVals.find(elem => elem.id === hasExpired)}
          placeholder={translator.expired}
          subText={translator.expired}
        />

        <CommonButton
          onPress={() =>
            filter(
              props,
              used,
              type,
              isPublic,
              withCode,
              hasExpired,
              createdAt,
              createdAtEndLimit,
              expiredAt,
              expiredAtEndLimit,
              usedAt,
              usedAtEndLimit,
            )
          }
          title={commonTranslator.show}
          style={{
            alignSelf: 'flex-start',
          }}
        />
      </PhoneView>
      <PhoneView>
        <SimpleText
          onPress={() => toggleShowProSearch()}
          style={{
            paddingTop: 15,
            paddingrRight: 15,
            paddingBottom: 15,
            cursor: 'pointer',
            ...styles.dark_blue_color,
          }}
          text={commonTranslator.advancedSearch}
        />
        <PhoneView
          style={{
            width: 20,
            height: 20,
            alignSelf: 'center',
          }}>
          <SimpleFontIcon
            onPress={() => toggleShowProSearch()}
            style={{
              ...styles.dark_blue_color,
            }}
            icon={wantedIcon}
          />
        </PhoneView>
      </PhoneView>
      {showProSearch && (
        <MyView>
          <PhoneView
            style={{
              ...styles.gap15,
            }}>
            <JustBottomBorderSelect
              setter={setIsPublic}
              values={allTrueFalseValues}
              value={allTrueFalseValues.find(elem => elem.id === isPublic)}
              placeholder={translator.isPublicFilter}
              subText={translator.isPublicFilter}
            />
            <JustBottomBorderSelect
              setter={setWithCode}
              values={allWithCodeKeyVals}
              value={allWithCodeKeyVals.find(elem => elem.id === withCode)}
              placeholder={translator.withOrWithOutCode}
              subText={translator.withOrWithOutCode}
            />

            <JustBottomBorderDatePicker
              placeholder={translator.startUseOffCode}
              subText={translator.startUseOffCode}
              setter={setUsedAt}
              value={usedAt}
            />
            <JustBottomBorderDatePicker
              placeholder={translator.endUseOffCode}
              subText={translator.endUseOffCode}
              setter={setUsedAtEndLimit}
              value={usedAtEndLimit}
            />

            <JustBottomBorderDatePicker
              placeholder={translator.startExpireOffCode}
              subText={translator.startExpireOffCode}
              setter={setExpiredAt}
              value={expiredAt}
            />
            <JustBottomBorderDatePicker
              placeholder={translator.endExpireOffCode}
              subText={translator.endExpireOffCode}
              setter={setExpiredAtEndLimit}
              value={expiredAtEndLimit}
            />
          </PhoneView>
        </MyView>
      )}
    </MyView>
  );
};
export default Filter;
