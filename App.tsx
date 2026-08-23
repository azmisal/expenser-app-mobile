import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TransactionListScreen } from './src/screens/TransactionListScreen';

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TransactionListScreen />
      <StatusBar style="auto" />
    </QueryClientProvider>
  );
}