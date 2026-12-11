import React, {useRef, useState} from 'react';
import {Pressable, Text} from 'react-native';
import {useTheme} from 'styled-components';
import {PhoneView, SimpleText} from '@/styles';
import {generalRequest} from '@/api/utility';
import {routes} from '@/api/apiRoutes';
import {showError, showSuccess} from '@/services/utility';

export default function InlineQuizRating({quiz, token, onSaved}) {
  const theme = useTheme();
  const busy = useRef(false);
  const [saving, setSaving] = useState(false);
  const save = async rate => {
    if (busy.current) return;
    busy.current = true;
    setSaving(true);
    try {
      const average = await generalRequest(
        routes.rateQuiz + quiz.generalMode + '/' + quiz.id,
        'put',
        {rate},
        'data',
        token,
      );
      if (average == null) return;
      onSaved({...quiz, stdRate: rate, rate: average});
      showSuccess();
    } catch (failure) {
      showError('ثبت امتیاز انجام نشد؛ دوباره تلاش کنید');
    } finally {
      busy.current = false;
      setSaving(false);
    }
  };
  return (
    <PhoneView style={{gap: 8, alignItems: 'center', padding: 10}}>
      <SimpleText text={saving ? 'در حال ثبت امتیاز...' : 'امتیاز شما'} />
      <PhoneView style={{direction: 'ltr', gap: 6}}>
        {[1, 2, 3, 4, 5].map(value => (
          <Pressable
            key={value}
            accessibilityRole="button"
            accessibilityLabel={value + ' از ۵ ستاره'}
            accessibilityState={{
              disabled: saving,
              selected: quiz.stdRate === value,
            }}
            disabled={saving}
            onPress={() => save(value)}
            style={{padding: 4, opacity: saving ? 0.5 : 1}}>
            <Text
              style={{
                fontSize: 28,
                color:
                  value <= (quiz.stdRate || 0)
                    ? '#b56b00'
                    : theme.colors.text.base,
              }}>
              {value <= (quiz.stdRate || 0) ? '★' : '☆'}
            </Text>
          </Pressable>
        ))}
      </PhoneView>
    </PhoneView>
  );
}
