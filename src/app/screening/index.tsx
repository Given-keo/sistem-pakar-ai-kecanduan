import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, type ScrollViewInstance } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { AnswerOptionCard } from '@/features/screening/components/answer-option-card';
import { QUESTION_PROMPT } from '@/features/screening/data/knowledgeBase';
import { useScreeningData } from '@/features/screening/hooks/use-screening-data';
import { evaluateScreening } from '@/features/screening/services/screeningService';
import { Badge } from '@/shared/components/badge';
import { AppButton } from '@/shared/components/button';
import { Card } from '@/shared/components/card';
import { DemoNotice } from '@/shared/components/demo-notice';
import { ProgressBar } from '@/shared/components/progress-bar';
import { Screen } from '@/shared/components/screen';
import { ErrorState, LoadingState } from '@/shared/components/state-views';
import { saveScreeningEvaluation } from '@/shared/database/repositories/screeningRepository';
import { getErrorMessage } from '@/shared/utils/errors';

import { Spacing } from '@/constants/theme';

export default function ScreeningScreen() {
  const db = useSQLiteContext();
  const { status, data, error, reload } = useScreeningData();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }, [currentIndex]);

  if (status === 'loading') {
    return (
      <Screen scroll={false}>
        <LoadingState message="Menyiapkan pertanyaan…" />
      </Screen>
    );
  }

  if (status === 'error') {
    return (
      <Screen>
        <ErrorState message={error} onRetry={reload} />
      </Screen>
    );
  }

  if (data.questions.length === 0) {
    return (
      <Screen>
        <ErrorState
          title="Knowledge base kosong"
          message="Tidak ada pertanyaan aktif yang dapat ditampilkan."
          onRetry={reload}
        />
      </Screen>
    );
  }

  const safeIndex = Math.min(currentIndex, data.questions.length - 1);
  const currentQuestion = data.questions[safeIndex];
  const selectedOptionId = answers[currentQuestion.id];
  const hasAnswered = selectedOptionId !== undefined;
  const isLastQuestion = safeIndex === data.questions.length - 1;
  const progress = (safeIndex + 1) / data.questions.length;

  const handleSelect = (optionId: number) => {
    setAnswers((current) => ({
      ...current,
      [currentQuestion.id]: optionId,
    }));
  };

  const handleBack = () => {
    if (safeIndex > 0) {
      setCurrentIndex(safeIndex - 1);
      return;
    }

    router.back();
  };

  const handleNext = async () => {
    if (!hasAnswered || isSaving) {
      return;
    }

    if (!isLastQuestion) {
      setCurrentIndex(safeIndex + 1);
      return;
    }

    const unansweredIndex = data.questions.findIndex(
      (question) => answers[question.id] === undefined,
    );
    if (unansweredIndex >= 0) {
      // Bring the user to the actual missing item instead of leaving them on the last one.
      setCurrentIndex(unansweredIndex);
      setSaveError(`Pertanyaan ${data.questions[unansweredIndex].code} belum dijawab.`);
      return;
    }

    setIsSaving(true);
    setSaveError(null);

    try {
      const evaluation = evaluateScreening({ ...data, answers });
      const historyId = await saveScreeningEvaluation(db, {
        evaluation,
        knowledgeBaseVersion: data.knowledgeBaseVersion,
        isDemo: data.isDemo,
        createdAt: new Date().toISOString(),
      });

      router.replace({
        pathname: '/screening/result',
        params: { historyId: String(historyId) },
      });
    } catch (saveFailure: unknown) {
      setSaveError(getErrorMessage(saveFailure));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Screen scrollRef={scrollRef}>
      {data.isDemo ? <DemoNotice compact /> : null}

      <ProgressBar
        value={progress}
        label={`Pertanyaan ${safeIndex + 1} dari ${data.questions.length}`}
        valueLabel={`${Math.round(progress * 100)}%`}
      />

      <Card>
        <View style={styles.questionHeader}>
          <Badge label={currentQuestion.dimensionName} tone="primary" />
          <ThemedText type="caption" themeColor="textSecondary">
            {currentQuestion.code}
          </ThemedText>
        </View>

        <ThemedText type="small" themeColor="textSecondary">
          {QUESTION_PROMPT}
        </ThemedText>
        <ThemedText type="subtitle">{currentQuestion.text}</ThemedText>
      </Card>

      <View accessibilityRole="radiogroup" style={styles.options}>
        {data.answerOptions.map((option) => (
          <AnswerOptionCard
            key={option.id}
            option={option}
            selected={selectedOptionId === option.id}
            disabled={isSaving}
            onPress={() => handleSelect(option.id)}
          />
        ))}
      </View>

      {!hasAnswered ? (
        <ThemedText type="caption" themeColor="textSecondary">
          Pilih salah satu jawaban untuk melanjutkan.
        </ThemedText>
      ) : null}

      {saveError ? <ErrorState title="Gagal menyimpan hasil" message={saveError} /> : null}

      <View style={styles.navRow}>
        <AppButton
          title={safeIndex === 0 ? 'Batal' : 'Kembali'}
          variant="secondary"
          onPress={handleBack}
          disabled={isSaving}
          style={styles.navButton}
        />
        <AppButton
          title={isLastQuestion ? 'Selesai' : 'Lanjut'}
          onPress={() => {
            void handleNext();
          }}
          disabled={!hasAnswered || isSaving}
          loading={isSaving}
          style={styles.navButton}
        />
      </View>

      <ThemedText type="caption" themeColor="textSecondary" style={styles.footnote}>
        {data.isDemo
          ? 'Skala jawaban, butir, dan bobot CF pada layar ini adalah data DEMO, bukan instrumen resmi. '
          : ''}
        Hasil screening bukan diagnosis klinis dan tidak menggantikan tenaga profesional.
      </ThemedText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.two,
    flexWrap: 'wrap',
  },
  options: {
    gap: Spacing.two,
  },
  navRow: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  navButton: {
    flex: 1,
  },
  footnote: {
    textAlign: 'center',
  },
});
