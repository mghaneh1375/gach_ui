import {routes} from '@/api/apiRoutes';
import UploadFile from '@/components/web/UploadFile';
import {CommonWebBox, PhoneView} from '@/styles';
import {styles} from '@/styles/common/styles';
import commonTranslator from '@/translator/common';
import React, {useState} from 'react';
import certTranslator from '../translator';
import {getCertificate} from '../utility';
import {showSuccess} from '@/services/utility';

function AddBatchStudents(props) {
  const [params, setParams] = useState();
  const [isWorking, setIsWorking] = useState(false);

  React.useEffect(() => {
    if (params !== undefined || isWorking) return;
    setIsWorking(true);
    props.setLoading(true);
    Promise.all([
      getCertificate(props.selectedCertificate.id, props.token),
    ]).then(res => {
      props.setLoading(false);
      if (res[0] === null) {
        props.setMode('list');
        return;
      }
      const tmp = [];
      res[0].params.forEach(element => {
        tmp.push(undefined);
      });
      setParams(res[0].params);
      setIsWorking(false);
    });
  }, [props, isWorking, params]);

  return (
    <CommonWebBox
      header={certTranslator.addBatchStudent}
      backBtn={true}
      onBackClick={() => props.setMode('list')}>
      <PhoneView
        style={{
          ...styles.gap15,
        }}>
        <UploadFile
          setResult={res => {
            showSuccess(commonTranslator.success);
            props.setMode('list');
          }}
          url={routes.addBatchUserToCert(props.selectedCertificate.id)}
          token={props.token}
          multi={false}
          title={commonTranslator.subjectDefinition}
          toggleShow={() => props.setMode('list')}
          maxFileSize={2}
          accept={['.xls', '.xlsx']}
        />
      </PhoneView>
    </CommonWebBox>
  );
}
export default AddBatchStudents;
