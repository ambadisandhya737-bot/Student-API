-- Create database if it does not exist
IF DB_ID('StudentDB') IS NULL
BEGIN
    CREATE DATABASE StudentDB;
END
GO

USE StudentDB;
GO

-- Create Student table matching StudentDB.dbo.Student and StudentModel
IF OBJECT_ID('dbo.Student', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Student (
        Sid INT PRIMARY KEY CHECK (Sid > 0),
        Sname VARCHAR(50) NOT NULL CHECK (LEN(LTRIM(RTRIM(Sname))) > 0 AND Sname NOT LIKE '%[^A-Za-z]%'),
        Course VARCHAR(50) NOT NULL CHECK (Course IN ('Testing', 'SQL', 'Python', 'java', 'Dotnet')),
        Fees INT NOT NULL CHECK (Fees > 0),
        Mobile VARCHAR(15) NOT NULL CHECK (LEN(Mobile) = 10 AND Mobile NOT LIKE '%[^0-9]%')
    );
END
GO

-- Seed sample records if the table is empty
IF NOT EXISTS (SELECT 1 FROM dbo.Student)
BEGIN
    INSERT INTO dbo.Student (Sid, Sname, Course, Fees, Mobile)
    VALUES
        (1, 'jhansi', 'Dotnet', 33000, '7396154880'),
        (2, 'rahul',  'java',   45000, '9234578231'),
        (3, 'sanjay', 'SQL',    33000, '9876543210'),
        (4, 'rajesh', 'python', 42000, '9123456780');
END
GO
