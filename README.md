import 'package:flutter/material.dart';

class WorkerScreen extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text("Add Worker"),
      ),
      body: Padding(
        padding: EdgeInsets.all(20),
        child: Column(
          children: [
            TextField(
              decoration: InputDecoration(
                labelText: "Worker Name",
              ),
            ),
            TextField(
              decoration: InputDecoration(
                labelText: "Mobile Number",
              ),
            ),
            TextField(
              decoration: InputDecoration(
                labelText: "Role",
              ),
            ),
            TextField(
              decoration: InputDecoration(
                labelText: "Daily Salary",
              ),
            ),
            SizedBox(height: 20),
            ElevatedButton(
              onPressed: () {},
              child: Text("Save Worker"),
            )
          ],
        ),
      ),
    );
  }
}
