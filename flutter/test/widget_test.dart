import 'package:flutter_test/flutter_test.dart';
import 'package:money_app/main.dart';

void main() {
  testWidgets('App launches without error', (WidgetTester tester) async {
    await tester.pumpWidget(const MoneyApp());
    await tester.pump();
    // App should show loading indicator first
    expect(find.byType(MoneyApp), findsOneWidget);
  });
}
