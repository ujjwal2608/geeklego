import { tva } from '@gluestack-ui/utils/nativewind-utils';
const style = tva({
  base: 'base-class',
  variants: {
    variant: {
      default: 'bg-primary'
    }
  }
});
console.log(style({ variant: 'default' }));
