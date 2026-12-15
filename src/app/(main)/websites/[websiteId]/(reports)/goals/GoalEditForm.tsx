import { Column, FormField, Grid, Label, Loading, TextField } from '@umami/react-zen';
import { ModalForm } from '@/components/ds/ModalForm';
import { useGoalDefinitionQuery, useMessages, useMobile, useUpdateQuery } from '@/components/hooks';
import { ActionSelect } from '@/components/input/ActionSelect';
import { LookupField } from '@/components/input/LookupField';

export function GoalEditForm({
  id,
  websiteId,
  onSave,
  onClose,
}: {
  id?: string;
  websiteId: string;
  onSave?: () => void;
  onClose?: () => void;
}) {
  const { t, labels } = useMessages();
  const { isMobile } = useMobile();
  const { data } = useGoalDefinitionQuery(websiteId, id);
  const { mutateAsync, error, touch } = useUpdateQuery(
    `/websites/${websiteId}/goals${id ? `/${id}` : ''}`,
  );

  const handleSubmit = async (formData: Record<string, any>) => {
    await mutateAsync(
      { name: formData.name, description: formData.description, parameters: formData.parameters },
      {
        onSuccess: async () => {
          touch('websites:goals');
          onSave?.();
          onClose?.();
        },
      },
    );
  };

  if (id && !data) {
    return <Loading placement="absolute" />;
  }

  const defaultValues = {
    name: '',
    parameters: { type: 'path', value: '' },
  };

  return (
    <ModalForm
      onSubmit={handleSubmit}
      error={error?.message}
      onClose={onClose}
      defaultValues={data || defaultValues}
    >
      {({ watch }) => {
        const type = watch('parameters.type');

        return (
          <>
            <FormField name="name" label={t(labels.name)} rules={{ required: t(labels.required) }}>
              <TextField autoFocus />
            </FormField>
            <Column gap="2">
              <Label>{t(labels.action)}</Label>
              {isMobile ? (
                <Column gap style={{ minWidth: 0 }}>
                  <FormField name="parameters.type" rules={{ required: t(labels.required) }}>
                    <ActionSelect />
                  </FormField>
                  <FormField name="parameters.value" rules={{ required: t(labels.required) }}>
                    {({ field }) => {
                      return (
                        <LookupField
                          websiteId={websiteId}
                          type={type}
                          allowCustomValue
                          {...field}
                        />
                      );
                    }}
                  </FormField>
                </Column>
              ) : (
                <Grid columns="260px 1fr" gap>
                  <Column style={{ minWidth: 0 }}>
                    <FormField name="parameters.type" rules={{ required: t(labels.required) }}>
                      <ActionSelect />
                    </FormField>
                  </Column>
                  <Column style={{ minWidth: 0 }}>
                    <FormField name="parameters.value" rules={{ required: t(labels.required) }}>
                      {({ field }) => {
                        return (
                          <LookupField
                            websiteId={websiteId}
                            type={type}
                            allowCustomValue
                            {...field}
                          />
                        );
                      }}
                    </FormField>
                  </Column>
                </Grid>
              )}
            </Column>
          </>
        );
      }}
    </ModalForm>
  );
}
