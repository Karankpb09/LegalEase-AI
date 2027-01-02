import 'package:flutter_test/flutter_test.dart';
import 'package:legalease_mobile/main.dart';
import 'package:legalease_mobile/services/api_service.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  testWidgets('Renders LegalEase AI login screen and legal disclaimer', (
    WidgetTester tester,
  ) async {
    SharedPreferences.setMockInitialValues({});
    final api = ApiService();
    await api.init();

    await tester.pumpWidget(LegalEaseApp(apiService: api));
    await tester.pumpAndSettle();

    expect(find.text('LegalEase AI'), findsOneWidget);
    expect(find.text('Sign in to your account'), findsOneWidget);
    expect(find.text('Create account'), findsOneWidget);
    expect(find.textContaining('Informational only'), findsOneWidget);
  });
}
