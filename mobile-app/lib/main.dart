import 'dart:convert';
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
  String selectedDept = 'MED';
  int selectedLevel = 1;
  int selectedSemester = 1;
  String searchQuery = '';
  Map<String, dynamic> scopeStore = {};
  String statusMessage = '';
  final TextEditingController jsonController = TextEditingController();
  final TextEditingController searchController = TextEditingController();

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
  void dispose() {
    jsonController.dispose();
    searchController.dispose();
    super.dispose();
  }

  void _importJson() {
    try {
      final decoded = jsonDecode(jsonController.text);
      if (decoded is Map<String, dynamic> && decoded['scopeStore'] is Map<String, dynamic>) {
        setState(() {
          scopeStore = decoded['scopeStore'] as Map<String, dynamic>;
          statusMessage = isArabic
              ? 'تم استيراد بيانات JSON وتحديث النطاقات بنجاح.'
              : 'JSON imported and scopes updated successfully.';
        });
      } else {
        setState(() {
          statusMessage = isArabic
              ? 'لم يتم العثور على حقل scopeStore في JSON.'
              : 'Missing scopeStore field in JSON.';
        });
      }
    } catch (_) {
      setState(() {
        statusMessage = isArabic
            ? 'صيغة JSON غير صالحة.'
            : 'Invalid JSON format.';
      });
    }
  }

  void _clearImportedJson() {
    setState(() {
      scopeStore = {};
      jsonController.clear();
      statusMessage = isArabic
          ? 'تم تصفير بيانات JSON المستوردة والملخص الإجمالي.'
          : 'Cleared imported JSON data and reset total summary.';
    });
  }

  Map<String, int> _computeTotals() {
    int totalCourses = 0;
    int totalFaculty = 0;
    int totalStudents = 0;

    for (final rawScope in scopeStore.values) {
      if (rawScope is Map<String, dynamic>) {
        if (rawScope['courses'] is List) {
          totalCourses += (rawScope['courses'] as List).length;
        }
        if (rawScope['faculty'] is List) {
          totalFaculty += (rawScope['faculty'] as List).length;
        }
        if (rawScope['students'] is List) {
          totalStudents += (rawScope['students'] as List).length;
        }
      }
    }

    return {
      'courses': totalCourses,
      'faculty': totalFaculty,
      'students': totalStudents,
    };
  }

  List<String> _entriesFor(String keyName) {
    final scopeKey = '2023-2024__S${selectedSemester}__${selectedDept}__L$selectedLevel';
    final rawScope = scopeStore[scopeKey];
    List<String> items = const [];
    if (rawScope is Map<String, dynamic> && rawScope[keyName] is List) {
      items = (rawScope[keyName] as List).map((e) => e.toString()).toList();
    }
    final q = searchQuery.trim().toLowerCase();
    if (q.isEmpty) return items;
    return items.where((item) => item.toLowerCase().contains(q)).toList();
  }

  Widget _buildEntrySection(String title, List<String> items) {
    return Padding(
      padding: const EdgeInsets.only(top: 10),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            '$title (${items.length})',
            style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: navy),
          ),
          const SizedBox(height: 4),
          if (items.isEmpty)
            Text(
              searchQuery.trim().isNotEmpty
                  ? (isArabic ? 'لا توجد نتائج مطابقة للبحث.' : 'No matching entries found.')
                  : (isArabic ? 'لا توجد عناصر في هذا النطاق.' : 'No entries in this scope.'),
              style: const TextStyle(fontSize: 12, color: Colors.black54),
            )
          else
            ...items.map(
              (item) => Padding(
                padding: const EdgeInsets.only(bottom: 4),
                child: Text('• $item', style: const TextStyle(fontSize: 13)),
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildStatTile(String label, int count, Color valueColor) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.all(10),
        decoration: BoxDecoration(
          color: const Color(0xFFF8FAFC),
          borderRadius: BorderRadius.circular(10),
          border: Border.all(color: Colors.black12),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(label, style: const TextStyle(fontSize: 11, color: Colors.black54)),
            const SizedBox(height: 4),
            Text(
              '$count',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: valueColor),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final totals = _computeTotals();
    final courses = _entriesFor('courses');
    final faculty = _entriesFor('faculty');
    final students = _entriesFor('students');

    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'UST by BAH',
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: navy,
cd ~/UST-by-BAH/mobile-app/lib && cat << 'EOF' > main.dart
import 'dart:convert';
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
  String selectedDept = 'MED';
  int selectedLevel = 1;
  int selectedSemester = 1;
  String searchQuery = '';
  Map<String, dynamic> scopeStore = {};
  String statusMessage = '';
  final TextEditingController jsonController = TextEditingController();
  final TextEditingController searchController = TextEditingController();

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
  void dispose() {
    jsonController.dispose();
    searchController.dispose();
    super.dispose();
  }

  void _importJson() {
    try {
      final decoded = jsonDecode(jsonController.text);
      if (decoded is Map<String, dynamic> && decoded['scopeStore'] is Map<String, dynamic>) {
        setState(() {
          scopeStore = decoded['scopeStore'] as Map<String, dynamic>;
          statusMessage = isArabic
              ? 'تم استيراد بيانات JSON وتحديث النطاقات بنجاح.'
              : 'JSON imported and scopes updated successfully.';
        });
      } else {
        setState(() {
          statusMessage = isArabic
              ? 'لم يتم العثور على حقل scopeStore في JSON.'
              : 'Missing scopeStore field in JSON.';
        });
      }
    } catch (_) {
      setState(() {
        statusMessage = isArabic
            ? 'صيغة JSON غير صالحة.'
            : 'Invalid JSON format.';
      });
    }
  }

  void _clearImportedJson() {
    setState(() {
      scopeStore = {};
      jsonController.clear();
      statusMessage = isArabic
          ? 'تم تصفير بيانات JSON المستوردة والملخص الإجمالي.'
          : 'Cleared imported JSON data and reset total summary.';
    });
  }

  Map<String, int> _computeTotals() {
    int totalCourses = 0;
    int totalFaculty = 0;
    int totalStudents = 0;

    for (final rawScope in scopeStore.values) {
      if (rawScope is Map<String, dynamic>) {
        if (rawScope['courses'] is List) {
          totalCourses += (rawScope['courses'] as List).length;
        }
        if (rawScope['faculty'] is List) {
          totalFaculty += (rawScope['faculty'] as List).length;
        }
        if (rawScope['students'] is List) {
          totalStudents += (rawScope['students'] as List).length;
        }
      }
    }

    return {
      'courses': totalCourses,
      'faculty': totalFaculty,
      'students': totalStudents,
    };
  }

  List<String> _entriesFor(String keyName) {
    final scopeKey = '2023-2024__S${selectedSemester}__${selectedDept}__L$selectedLevel';
    final rawScope = scopeStore[scopeKey];
    List<String> items = const [];
    if (rawScope is Map<String, dynamic> && rawScope[keyName] is List) {
      items = (rawScope[keyName] as List).map((e) => e.toString()).toList();
    }
    final q = searchQuery.trim().toLowerCase();
    if (q.isEmpty) return items;
    return items.where((item) => item.toLowerCase().contains(q)).toList();
  }

  Widget _buildEntrySection(String title, List<String> items) {
    return Padding(
      padding: const EdgeInsets.only(top: 10),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            '$title (${items.length})',
            style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: navy),
          ),
          const SizedBox(height: 4),
          if (items.isEmpty)
            Text(
              searchQuery.trim().isNotEmpty
                  ? (isArabic ? 'لا توجد نتائج مطابقة للبحث.' : 'No matching entries found.')
                  : (isArabic ? 'لا توجد عناصر في هذا النطاق.' : 'No entries in this scope.'),
              style: const TextStyle(fontSize: 12, color: Colors.black54),
            )
          else
            ...items.map(
              (item) => Padding(
                padding: const EdgeInsets.only(bottom: 4),
                child: Text('• $item', style: const TextStyle(fontSize: 13)),
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildStatTile(String label, int count, Color valueColor) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.all(10),
        decoration: BoxDecoration(
          color: const Color(0xFFF8FAFC),
          borderRadius: BorderRadius.circular(10),
          border: Border.all(color: Colors.black12),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(label, style: const TextStyle(fontSize: 11, color: Colors.black54)),
            const SizedBox(height: 4),
            Text(
              '$count',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: valueColor),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final totals = _computeTotals();
    final courses = _entriesFor('courses');
    final faculty = _entriesFor('faculty');
    final students = _entriesFor('students');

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
            if (statusMessage.isNotEmpty)
              Container(
                margin: const EdgeInsets.only(bottom: 12),
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: const Color(0xFFF0FDFA),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: teal),
                ),
                child: Text(statusMessage, style: const TextStyle(color: navy, fontWeight: FontWeight.w600)),
              ),
            Card(
              color: Colors.white,
              child: Padding(
                padding: const EdgeInsets.all(14),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      isArabic ? 'الملخص الإجمالي عبر النطاقات' : 'Total Summary Across Scopes',
                      style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14, color: navy),
                    ),
                    const SizedBox(height: 10),
                    Row(
                      children: [
                        _buildStatTile(isArabic ? 'المقررات' : 'Courses', totals['courses'] ?? 0, navy),
                        const SizedBox(width: 8),
                        _buildStatTile(isArabic ? 'الدكاترة' : 'Faculty', totals['faculty'] ?? 0, teal),
                        const SizedBox(width: 8),
                        _buildStatTile(isArabic ? 'الطلاب' : 'Students', totals['students'] ?? 0, navy),
                      ],
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 12),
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
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 8,
                      children: [1, 2].map((sem) {
                        final active = selectedSemester == sem;
                        return ChoiceChip(
                          label: Text(
                            isArabic
                                ? (sem == 1 ? 'الفصل الدراسي الأول' : 'الفصل الدراسي الثاني')
                                : (sem == 1 ? 'First Semester' : 'Second Semester'),
                          ),
                          selected: active,
                          onSelected: (_) => setState(() => selectedSemester = sem),
                        );
                      }).toList(),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 12),
            ...departments.map((dept) {
              final code = dept['code']!;
              final isSelectedDept = selectedDept == code;
              return Card(
                color: Colors.white,
                margin: const EdgeInsets.only(bottom: 10),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12),
                  side: BorderSide(color: isSelectedDept ? teal : Colors.black12),
                ),
                child: Padding(
                  padding: const EdgeInsets.all(14),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        '${isArabic ? dept['ar'] : dept['en']} ($code)',
                        style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15, color: navy),
                      ),
                      const SizedBox(height: 8),
                      Wrap(
                        spacing: 6,
                        runSpacing: 6,
                        children: List.generate(5, (i) {
                          final lvl = i + 1;
                          final active = isSelectedDept && selectedLevel == lvl;
                          return ChoiceChip(
                            label: Text(isArabic ? 'المستوى $lvl' : 'Level $lvl'),
                            selected: active,
                            onSelected: (_) => setState(() {
                              selectedDept = code;
                              selectedLevel = lvl;
                            }),
                          );
                        }),
                      ),
                    ],
                  ),
                ),
              );
            }),
            Card(
              color: Colors.white,
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      isArabic
                          ? 'بيانات النطاق ($selectedDept - المستوى $selectedLevel - الفصل $selectedSemester)'
                          : 'Scope Data ($selectedDept - Level $selectedLevel - Sem $selectedSemester)',
                      style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15, color: navy),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: searchController,
                      onChanged: (val) => setState(() => searchQuery = val),
                      decoration: InputDecoration(
                        border: const OutlineInputBorder(),
                        hintText: isArabic
                            ? 'ابحث في المقررات والدكاترة والطلاب...'
                            : 'Search courses, faculty, and students...',
                        suffixIcon: searchQuery.isNotEmpty
                            ? IconButton(
                                icon: const Icon(Icons.clear),
                                onPressed: () {
                                  searchController.clear();
                                  setState(() => searchQuery = '');
                                },
                              )
                            : null,
                      ),
                    ),
                    _buildEntrySection(isArabic ? 'المقررات' : 'Courses', courses),
                    _buildEntrySection(isArabic ? 'أعضاء هيئة التدريس' : 'Faculty', faculty),
                    _buildEntrySection(isArabic ? 'الطلاب' : 'Students', students),
                    const SizedBox(height: 14),
                    TextField(
                      controller: jsonController,
                      maxLines: 4,
                      decoration: InputDecoration(
                        border: const OutlineInputBorder(),
                        hintText: isArabic
                            ? 'الصق JSON المصدر من لوحة التحكم هنا...'
                            : 'Paste JSON exported from web-admin here...',
                      ),
                    ),
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: [
                        ElevatedButton(
                          onPressed: _importJson,
                          style: ElevatedButton.styleFrom(backgroundColor: teal, foregroundColor: Colors.white),
                          child: Text(isArabic ? 'استيراد JSON' : 'Import JSON'),
                        ),
                        OutlinedButton(
                          onPressed: _clearImportedJson,
                          style: OutlinedButton.styleFrom(foregroundColor: navy),
                          child: Text(isArabic ? 'تصفير JSON المستورد' : 'Clear Imported JSON'),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
