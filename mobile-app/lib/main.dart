import 'package:flutter/material.dart';

void main() {
  runApp(const UstByBahApp());
}

class UstByBahApp extends StatefulWidget {
  const UstByBahApp({super.key});

  @override
  State<UstByBahApp> createState() => _UstByBahAppState();
}

class _UstByBahAppState extends State<UstByBahApp> {
  bool isArabic = true;

  static const Color navy = Color(0xFF0F2C59);
  static const Color teal = Color(0xFF00A896);

  static const List> departments = [
    {'code': 'MED', 'ar': 'الطب البشري', 'en': 'Human Medicine'},
    {'code': 'PHARM', 'ar': 'الصيدلة', 'en': 'Pharmacy'},
    {'code': 'MLS', 'ar': 'المختبرات الطبية', 'en': 'Medical Laboratories'},
    {'code': 'NURS', 'ar': 'التمريض', 'en': 'Nursing'},
    {'code': 'DENT', 'ar': 'طب وجراحة الأسنان', 'en': 'Dental Medicine and Surgery'},
    {'code': 'HS', 'ar': 'العلوم الصحية', 'en': 'Health Sciences'},
  ];

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'UST by BAH',
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: navy, primary: navy, secondary: teal),
        scaffoldBackgroundColor: const Color(0xFFF8FAFC),
        useMaterial3: true,
      ),
      builder: (context, child) {
        return Directionality(
          textDirection: isArabic ? TextDirection.rtl : TextDirection.ltr,
          child: child ?? const SizedBox.shrink(),
        );
      },
      home: Scaffold(
        appBar: AppBar(
          backgroundColor: navy,
          foregroundColor: Colors.white,
          title: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('UST by BAH', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 18)),
              Text(
                isArabic
                    ? 'جامعة العلوم والتكنولوجيا UST – فرع مأرب'
                    : 'UST – Marib Branch, Yemen',
                style: const TextStyle(fontSize: 11, color: Color(0xFF99F6E4)),
              ),
            ],
          ),
          actions: [
            TextButton(
              onPressed: () => setState(() => isArabic = !isArabic),
              style: TextButton.styleFrom(
                backgroundColor: teal,
                foregroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
              ),
              child: Text(isArabic ? 'EN' : 'AR', style: const TextStyle(fontWeight: FontWeight.bold)),
            ),
            const SizedBox(width: 10),
          ],
        ),
        body: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            Card(
              color: Colors.white,
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      isArabic ? 'السنة الأكاديمية: 2023-2024' : 'Academic Year: 2023-2024',
                      style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16, color: navy),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      isArabic
                          ? 'كلية الطب والعلوم الصحية (CMHS) — 6 أقسام × 5 مستويات'
                          : 'College of Medicine and Health Sciences (CMHS) — 6 Depts × 5 Levels',
                      style: const TextStyle(fontSize: 13, color: Colors.black87),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 12),
            ...departments.map(
              (dept) => Card(
                color: Colors.white,
                margin: const EdgeInsets.only(bottom: 10),
                child: Padding(
                  padding: const EdgeInsets.all(14),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        '${isArabic ? dept['ar'] : dept['en']} (${dept['code']})',
                        style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15, color: navy),
                      ),
                      const SizedBox(height: 8),
                      Wrap(
                        spacing: 6,
                        runSpacing: 6,
                        children: List.generate(
                          5,
                          (i) => Chip(
                            label: Text(isArabic ? 'المستوى ${i + 1}' : 'Level ${i + 1}'),
                            backgroundColor: const Color(0xFFF0FDFA),
                            side: const BorderSide(color: teal),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
