import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

class DashboardScreen extends StatelessWidget {
  final String role;

  const DashboardScreen({super.key, required this.role});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(
        title: Text('$role Workspace'),
        actions: [
          IconButton(
            icon: const Icon(Icons.logout),
            onPressed: () => context.go('/login'),
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Banner Welcome
            _buildWelcomeBanner(context),
            const SizedBox(height: 24),

            // Conditional view layouts based on user roles
            if (role == 'Student') ...[
              _buildStudentView(context),
            ] else if (role == 'Faculty') ...[
              _buildFacultyView(context),
            ] else ...[
              _buildAdminView(context),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildWelcomeBanner(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [Color(0xFF0E8DF2), Color(0xFF6366F1)],
        ),
        borderRadius: BorderRadius.circular(20),
        boxShadow: [
          BoxShadow(
            color: const Color(0xFF0E8DF2).withOpacity(0.3),
            blurRadius: 12,
            offset: const Offset(0, 6),
          )
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Row(
            children: [
              Icon(Icons.auto_awesome, color: Colors.white, size: 20),
              SizedBox(width: 8),
              Text(
                'AI Analytics Terminal Active',
                style: TextStyle(color: Colors.white70, fontSize: 12, fontWeight: FontWeight.bold),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Text(
            role == 'Student' ? 'Welcome Back, Alex Rivera' : 'Institutional Console Access',
            style: const TextStyle(color: Colors.white, fontSize: 22, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 6),
          const Text(
            'Keep track of daily class registers, CGPA forecasts, and pending dues.',
            style: TextStyle(color: Colors.white70, fontSize: 13),
          ),
        ],
      ),
    );
  }

  Widget _buildStudentView(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Main Quick Action QR Scanner launcher
        ElevatedButton.icon(
          onPressed: () => context.push('/attendance/scan'),
          style: ElevatedButton.styleFrom(
            backgroundColor: const Color(0xFF10B981),
            foregroundColor: Colors.white,
            minimumSize: const Size(double.infinity, 56),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          ),
          icon: const Icon(Icons.qr_code_scanner),
          label: const Text(
            'Scan Class QR Code for Attendance Check-in',
            style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14),
          ),
        ),
        const SizedBox(height: 24),

        // Quick Metrics Cards Grid
        const Text(
          'My Performance Index',
          style: TextStyle(fontWeight: FontWeight.bold, fontSize: 18),
        ),
        const SizedBox(height: 12),
        GridView.count(
          crossAxisCount: 2,
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          mainAxisSpacing: 12,
          crossAxisSpacing: 12,
          childAspectRatio: 1.4,
          children: [
            _buildMetricCard('Current CGPA', '9.12 / 10.0', Icons.workspace_premium, Colors.amber),
            _buildMetricCard('Total Attendance', '92.5%', Icons.check_circle, Colors.emerald),
            _buildMetricCard('Billing Balances', '₹0.0', Icons.payment, Colors.red),
            _buildMetricCard('Risk Forecast', 'Low Risk', Icons.psychology, Colors.blue),
          ],
        ),
        const SizedBox(height: 24),

        // Placement loop applications
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.between,
                  children: [
                    const Text('Corporate Placement', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, py: 4),
                      decoration: BoxDecoration(color: Colors.emerald.withOpacity(0.15), borderRadius: BorderRadius.circular(12)),
                      child: const Text('Placed', style: TextStyle(color: Colors.emerald, fontSize: 11, fontWeight: FontWeight.bold)),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                const Text('Offer secured at Stripe Inc. as Frontend Engineer Intern starting June 2026.', style: TextStyle(fontSize: 13, color: Colors.grey)),
              ],
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildFacultyView(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text('Faculty Registers Dashboard', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 18)),
        const SizedBox(height: 12),
        Card(
          child: ListTile(
            leading: const Icon(Icons.menu_book, color: Color(0xFF0E8DF2)),
            title: const Text('Distributed Systems (CS601)'),
            subtitle: const Text('Semester 6 • Section A • 9:00 AM'),
            trailing: IconButton(
              icon: const Icon(Icons.arrow_forward_ios, size: 16),
              onPressed: () {},
            ),
          ),
        ),
        const SizedBox(height: 12),
        Card(
          child: ListTile(
            leading: const Icon(Icons.psychology, color: Color(0xFF6366F1)),
            title: const Text('Machine Learning (CS602)'),
            subtitle: const Text('Semester 6 • Section B • 11:30 AM'),
            trailing: IconButton(
              icon: const Icon(Icons.arrow_forward_ios, size: 16),
              onPressed: () {},
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildAdminView(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text('Administrative Summary', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 18)),
        const SizedBox(height: 12),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Row(
                  mainAxisAlignment: MainAxisAlignment.between,
                  children: [
                    Text('System Health', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                    Icon(Icons.check_circle_outline, color: Colors.emerald),
                  ],
                ),
                const SizedBox(height: 12),
                LinearProgressIndicator(value: 0.94, backgroundColor: Colors.grey.shade800, color: const Color(0xFF0E8DF2)),
                const SizedBox(height: 8),
                const Text('Overall data seed sync completion is sitting at 94.2%', style: TextStyle(fontSize: 12, color: Colors.grey)),
              ],
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildMetricCard(String title, String val, IconData icon, Color color) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(12.0),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.between,
              children: [
                Text(title, style: const TextStyle(fontSize: 11, color: Colors.grey, fontWeight: FontWeight.bold)),
                Icon(icon, color: color, size: 16),
              ],
            ),
            Text(val, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.black)),
          ],
        ),
      ),
    );
  }
}
