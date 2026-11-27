import 'package:flutter_test/flutter_test.dart';
import 'package:ust_by_bah/main.dart';

void main() {
  testWidgets('UstByBahApp renders main screen', (WidgetTester tester) async {
    await tester.pumpWidget(const UstByBahApp());
    expect(find.text('UST by BAH'), findsOneWidget);
  });
}
