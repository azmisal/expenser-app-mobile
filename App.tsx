import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { TransactionListScreen } from './src/screens/TransactionListScreen';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { CreateTransactionScreen } from './src/screens/CreateTransactionScreen';

const queryClient = new QueryClient();
const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={{
            headerShown: false,
            tabBarActiveTintColor: '#2B4C3F',
            tabBarInactiveTintColor: '#8A8478',
            tabBarStyle: { backgroundColor: '#FAF7F2' },
          }}
        >
          <Tab.Screen name="Transactions" component={TransactionListScreen} />
          <Tab.Screen name="Dashboard" component={DashboardScreen} />
          <Tab.Screen name="Add" component={CreateTransactionScreen} />
        </Tab.Navigator>
      </NavigationContainer>
      <StatusBar style="auto" />
    </QueryClientProvider>
  );
}