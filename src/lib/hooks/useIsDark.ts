import { useMantineColorScheme } from '@mantine/core';
import { useMounted } from '@mantine/hooks';

/** False on the server and first render, so the saved color scheme can't cause a hydration mismatch. */
export default function useIsDark() {
    const mounted = useMounted();
    const { colorScheme } = useMantineColorScheme();

    return mounted && colorScheme === 'dark';
}
