import { Grid } from '@umami/react-zen';

const LAYOUTS = {
  one: { columns: 'minmax(0, 1fr)' },
  two: {
    columns: {
      base: 'minmax(0, 1fr)',
      md: 'repeat(auto-fill, minmax(560px, 1fr))',
    },
  },
  three: {
    columns: {
      base: 'minmax(0, 1fr)',
      md: 'repeat(auto-fill, minmax(360px, 1fr))',
    },
  },
  'one-two': { columns: { base: 'minmax(0, 1fr)', lg: 'repeat(3, minmax(0, 1fr))' } },
  'two-one': { columns: { base: 'minmax(0, 1fr)', lg: 'repeat(3, minmax(0, 1fr))' } },
};

export function GridRow(props: {
  layout?: 'one' | 'two' | 'three' | 'one-two' | 'two-one' | 'compare';
  className?: string;
  children?: any;
}) {
  const { layout = 'two', children, ...otherProps } = props;
  return (
    <Grid gap="3" {...LAYOUTS[layout]} {...otherProps}>
      {children}
    </Grid>
  );
}
