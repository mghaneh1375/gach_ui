import {
  faPaperclip,
  faPlus,
  faRotateRight,
  faTrash,
} from '@fortawesome/free-solid-svg-icons';
import React, {useState} from 'react';
import {changeText, showError, trueFalseValues} from '@/services/utility';
import {
  CommonRadioButton,
  CommonWebBox,
  MyView,
  PhoneView,
  SimpleText,
} from '@/styles';
import CommonDataTable from '@/styles/common/CommonDataTable.jsx';
import {FontIcon, SimpleFontIcon} from '@/styles/common/FontIcon.jsx';
import JustBottomBorderTextInput from '@/styles/common/JustBottomBorderTextInput.jsx';
import {styles} from '@/styles/common/styles.js';
import AttachBox from '../../ticket/components/show/attachBox/AttachBox.jsx';
import Translate from '../translator';
import {useFilePicker} from 'use-file-picker';
import {addCertificate, editCertificate, getCertificate} from '../utility';
import NextButtons from '../components/NextButtons.jsx';
import commonTranslator from '@/translator/common.js';
import JustBottomBorderSelect from '@/styles/common/JustBottomBorderSelect.jsx';
import {fileRequest} from '@/api/utility.js';
import {routes} from '@/api/apiRoutes';
let inc = 1;
function Create(props) {
  const [certName, setCertName] = useState();
  const [qrSize, setQrSize] = useState();
  const [qrHorizontalDistance, setQrHorizontalDistance] = useState();
  const [qrVerticalDistance, setQrVerticalDistance] = useState();
  const [isLandscape, setIsLandscape] = useState(true);
  const [paramName, setParamName] = useState();
  const [fontSize, setFontSize] = useState();
  const [isBold, setIsBold] = useState(true);
  const [fromRightScreen, setFromRightScreen] = useState();
  const [fromTopScreen, setFromTopScreen] = useState();
  const [offset, setOffset] = useState();
  const [isCenter, setIsCenter] = useState(true);
  const [xMode, setXMode] = useState('fromRight');
  const [tableData, setTableData] = useState([]);
  const [openFileSelector, {filesContent, loading, errors, clear, remove}] =
    useFilePicker({
      maxFileSize: 6,
      accept: ['image/*'],
      readAs: 'DataURL',
      multiple: false,
    });
  const clearData = React.useCallback(() => {
    setParamName('');
    setFontSize('');
    setIsBold(false);
    setFromRightScreen('');
    setFromTopScreen('');
    setOffset('');
    setIsCenter('');
    setXMode('fromRight');
  }, []);
  const addToData = React.useCallback(() => {
    if (
      ((fontSize === undefined || fontSize.length === '') &&
        paramName === undefined) ||
      (paramName.length === '' && fromTopScreen === undefined)
    ) {
      showError(commonTranslator.pleaseFillAllFields);
      return;
    }
    if (
      xMode === 'fromRight' &&
      (fromRightScreen === undefined || fromRightScreen === '')
    ) {
      showError(commonTranslator.pleaseFillAllFields);
      return;
    }
    if (xMode !== 'fromRight' && (offset === undefined || offset === ''))
      setOffset(0);
    const data = {
      fontSize: fontSize,
      paramName: paramName,
      isBold: isBold,
      fromRightScreen: fromRightScreen,
      fromTopScreen: fromTopScreen,
      offset: offset,
      isCenter: isCenter,
      xMode: xMode,
      id: inc++,
    };
    clearData();
    const tableDataTmp = [];
    tableDataTmp.push(data);
    tableData.forEach(elem => {
      tableDataTmp.push(elem);
    });
    setTableData(tableDataTmp);
  }, [
    paramName,
    offset,
    isBold,
    xMode,
    isCenter,
    fromRightScreen,
    fromTopScreen,
    fontSize,
    tableData,
    clearData,
  ]);
  const [data, setData] = useState();
  const [isWorking, setIsWorking] = useState(false);
  React.useEffect(() => {
    if (props.certId === undefined || data !== undefined || isWorking) return;
    setIsWorking(true);
    props.setLoading(true);
    Promise.all([getCertificate(props.certId, props.token)]).then(res => {
      props.setLoading(false);
      if (res[0] === null) {
        props.setMode('list');
        return;
      }
      setData(res[0]);
      setCertName(res[0].title);
      setTableData(
        res[0].params.map(elem => {
          const tmp = {
            paramName: elem.title,
            id: inc++,
            fromTopScreen: elem.y,
            xMode: elem.x === undefined ? 'center' : 'fromRight',
            isCenter: elem.x === undefined ? true : false,
            isBold: elem.isBold,
            fontSize: elem.fontSize,
          };
          if (tmp.xMode === 'fromRight') tmp.fromRightScreen = elem.x;
          else tmp.offset = elem.centerOffset;
          return tmp;
        }),
      );
      setQrSize(res[0].qrSize);
      setIsLandscape(res[0].isLandscape);
      setQrHorizontalDistance(res[0].qrX);
      setQrVerticalDistance(res[0].qrY);
      setIsWorking(false);
    });
  }, [props, isWorking, data]);
  const columns = [
    {
      name: Translate.param,
      selector: row => row.paramName,
      grow: 1,
      center: true,
    },
    {
      name: Translate.typeOfFont,
      selector: row => (row.isBold === true ? 'بولد' : 'عادی'),
      grow: 1,
      center: true,
    },
    {
      name: Translate.fontSize,
      selector: row => row.fontSize,
      grow: 1,
      center: true,
    },
    {
      name: Translate.calcBased,
      selector: row => (row.xMode === 'center' ? 'مرکز' : 'فاصله از راست'),
      grow: 1,
      center: true,
    },
    {
      name: Translate.horizontalDistanceOrOffser,
      selector: row =>
        row.xMode === 'center' ? row.offset : row.fromRightScreen,
      grow: 1,
      center: true,
    },
    {
      name: Translate.verticalDistance,
      selector: row => row.fromTopScreen,
      grow: 1,
      center: true,
    },
    {
      name: '',
      style: {
        justifyContent: 'end',
      },
      cell: (row, index, column, id) => {
        return (
          <SimpleFontIcon
            onPress={() => {
              console.log(row.id);
              setSelectedIdxForRemove(row.id);
            }}
            kind={'normal'}
            style={{
              marginLeft: 100,
              alignSelf: 'center',
            }}
            icon={faTrash}
          />
        );
      },
      grow: 1,
    },
  ];
  const [selectedIdxForRemove, setSelectedIdxForRemove] = useState();
  React.useEffect(() => {
    if (selectedIdxForRemove === undefined) return;
    removeFromTable();
  }, [selectedIdxForRemove, removeFromTable]);
  const removeFromTable = React.useCallback(() => {
    const tmp = tableData.filter(elem => {
      return selectedIdxForRemove !== elem.id;
    });
    setTableData(tmp);
    setSelectedIdxForRemove(undefined);
  }, [tableData, selectedIdxForRemove]);
  return (
    <MyView>
      <CommonWebBox
        header={Translate.createNewCert}
        backBtn={true}
        onBackClick={() => props.setMode('list')}>
        <PhoneView
          style={{
            ...styles.gap15,
          }}>
          <JustBottomBorderTextInput
            onChangeText={text => changeText(text, setCertName)}
            placeholder={Translate.certName}
            subText={Translate.certName}
            value={certName}
          />
          <SimpleText
            style={{
              ...styles.alignSelfCenter,
            }}
            text={Translate.certType}
          />
          <CommonRadioButton
            status={isLandscape === true ? 'checked' : 'unchecked'}
            onPress={() => setIsLandscape(true)}
            text={Translate.vertical}
          />
          <CommonRadioButton
            status={isLandscape === false ? 'checked' : 'unchecked'}
            onPress={() => setIsLandscape(false)}
            text={Translate.horizontal}
          />
        </PhoneView>
        <MyView>
          <PhoneView
            style={{
              ...styles.gap15,
            }}>
            <JustBottomBorderTextInput
              placeholder={Translate.qrSize}
              subText={Translate.qrSize}
              value={qrSize}
              onChangeText={text => changeText(text, setQrSize)}
              justNum={true}
            />
            <JustBottomBorderTextInput
              placeholder={Translate.horizontalDistance}
              subText={Translate.horizontalDistance}
              value={qrHorizontalDistance}
              justNum={true}
              onChangeText={text => changeText(text, setQrHorizontalDistance)}
            />
            <JustBottomBorderTextInput
              placeholder={Translate.verticalDistance}
              subText={Translate.verticalDistance}
              value={qrVerticalDistance}
              justNum={true}
              onChangeText={text => changeText(text, setQrVerticalDistance)}
            />
          </PhoneView>
        </MyView>
      </CommonWebBox>
      <CommonWebBox header={Translate.dynamicParameters}>
        <PhoneView
          style={{
            ...styles.gap15,
          }}>
          <CommonRadioButton
            status={xMode === 'fromRight' ? 'checked' : 'unchecked'}
            onPress={() => setXMode('fromRight')}
            text={Translate.rightDistance}
          />
          <CommonRadioButton
            status={xMode === 'center' ? 'checked' : 'unchecked'}
            onPress={() => setXMode('center')}
            text={Translate.center}
          />
          {xMode === 'center' && (
            <JustBottomBorderTextInput
              onChangeText={e => changeText(e, setOffset)}
              justNum={true}
              placeholder={Translate.offset}
              subText={Translate.offset}
              value={props.offset}
              setOffset={props.setOffset}
            />
          )}
          <JustBottomBorderTextInput
            placeholder={Translate.paramName}
            subText={Translate.paramName}
            value={paramName}
            onChangeText={text => changeText(text, setParamName)}
          />
          <JustBottomBorderSelect
            placeholder={Translate.isBold}
            subText={Translate.normalOrBold}
            value={trueFalseValues.find(elem => elem.id === isBold)}
            values={trueFalseValues}
            setter={setIsBold}
            justNum={true}
          />
          <JustBottomBorderTextInput
            placeholder={Translate.fontSize}
            subText={Translate.matchingWord}
            value={fontSize}
            onChangeText={text => changeText(text, setFontSize)}
            justNum={true}
          />
          {xMode === 'fromRight' && (
            <JustBottomBorderTextInput
              placeholder={Translate.horizontalDistance}
              subText={Translate.fromRightScreen}
              value={fromRightScreen}
              onChangeText={text => changeText(text, setFromRightScreen)}
              justNum={true}
            />
          )}

          <JustBottomBorderTextInput
            placeholder={Translate.verticalDistance}
            subText={Translate.fromTopScreen}
            value={fromTopScreen}
            onChangeText={text => changeText(text, setFromTopScreen)}
            justNum={true}
          />
        </PhoneView>
        <MyView
          style={{
            ...styles.alignItemsEnd,
          }}>
          <PhoneView
            style={{
              ...styles.gap15,
            }}>
            <FontIcon
              theme="rect"
              type={'rect'}
              kind={'normal'}
              icon={faRotateRight}
              onPress={() => clearData()}
            />
            <FontIcon
              theme="rect"
              type={'rect'}
              kind={'normal'}
              back={'yellow'}
              onPress={() => addToData()}
              icon={faPlus}
            />
          </PhoneView>
        </MyView>
        <CommonDataTable groupOps={[]} columns={columns} data={tableData} />
      </CommonWebBox>
      <CommonWebBox>
        <PhoneView
          style={{
            ...styles.gap15,
          }}>
          <SimpleText
            style={{
              ...styles.alignSelfCenter,
              ...styles.BlueBold,
            }}
            text={Translate.selectFiles}
          />
          <SimpleFontIcon
            onPress={() => openFileSelector()}
            kind={'normal'}
            icon={faPaperclip}
          />
          {filesContent !== undefined && filesContent.length > 0 && (
            <PhoneView
              style={{
                marginTop: 20,
              }}>
              <AttachBox
                filename={filesContent[0].name}
                fileContent={filesContent[0].content}
              />
            </PhoneView>
          )}
          {(filesContent === undefined || filesContent.length === 0) &&
            data !== undefined && <AttachBox filename={data.img} />}
        </PhoneView>
      </CommonWebBox>
      <NextButtons
        onCancel={() => props.setMode('list')}
        onNext={async () => {
          if (
            tableData === undefined ||
            tableData.length === 0 ||
            (props.certId === undefined &&
              (filesContent === undefined || filesContent.length === 0))
          ) {
            showError(commonTranslator.pleaseFillAllFields);
            return;
          }
          const certData = {
            title: certName,
            isLandscape: isLandscape,
            qrX: qrHorizontalDistance,
            qrY: qrVerticalDistance,
            qrSize: qrSize,
            params: tableData.map(elem => {
              elem.isCenter = undefined;
              elem.title = elem.paramName;
              elem.y = elem.fromTopScreen;
              if (elem.xMode === 'fromRight') {
                elem.x = elem.fromRightScreen;
              } else {
                elem.isCenter = true;
                elem.centerOffset = elem.offset;
              }
              elem.paramName = undefined;
              elem.xMode = undefined;
              elem.offset = undefined;
              elem.fromRightScreen = undefined;
              elem.fromTopScreen = undefined;
              elem.id = undefined;
              return elem;
            }),
          };
          props.setLoading(true);
          let res =
            props.certId === undefined
              ? await addCertificate(certData, props.token)
              : await editCertificate(props.certId, certData, props.token);
          props.setLoading(false);
          if (res !== null) {
            certData.id = props.certId === undefined ? res : props.certId;
            if (filesContent !== undefined && filesContent.length > 0) {
              await fetch(filesContent[0].content)
                .then(res => res.blob())
                .then(async blob => {
                  const formData = new FormData();
                  formData.append('file', blob, filesContent[0].name);
                  res = await fileRequest(
                    routes.setCertificateImg + certData.id,
                    'post',
                    formData,
                    'url',
                    props.token,
                  );
                  if (res !== null) {
                    certData.img = res;
                    if (props.certId === undefined) props.addItem(certData);
                    else props.update(certData);
                  }
                });
            } else {
              certData.img = data.img;
              props.update(certData);
            }
          }
          props.setMode('list');
        }}
      />
    </MyView>
  );
}
export default Create;
