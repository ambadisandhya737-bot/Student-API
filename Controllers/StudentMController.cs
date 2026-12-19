using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using StudentApplicationAPI.Database;
using StudentApplicationAPI.Models;

namespace StudentApplicationAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class StudentMController : ControllerBase
    {
        private readonly string cs;

        public StudentMController(DbConnectionProvider dbConnection)
        {
            cs = dbConnection.ConnectionString;
        }

        [HttpPost]
        public IActionResult InsertStudents(int Sid, string Sname, string Course, int Fees, string Mobile)
        {
            try
            {
                using (SqlConnection cn = new SqlConnection(cs))
                {
                    cn.Open();
                    string qry = "insert into student values(@Sid,@Sname,@Course,@Fees,@Mobile)";
                    SqlCommand cmd = new SqlCommand(qry, cn);
                    cmd.Parameters.AddWithValue("@Sid", Sid);
                    cmd.Parameters.AddWithValue("@Sname", Sname);
                    cmd.Parameters.AddWithValue("@Course", Course);
                    cmd.Parameters.AddWithValue("@Fees", Fees);
                    cmd.Parameters.AddWithValue("@Mobile", Mobile);
                    int c = cmd.ExecuteNonQuery();
                    if (c != 0)
                    {
                        return Ok("Sucessful insertion!!!!!!!!");
                    }
                    else
                    {
                        return BadRequest("Failed");
                    }
                }
            }
            catch (SqlException ex)
            {
                return BadRequest("SQL Error: " + ex.Message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Error: " + ex.Message);
            }
        }

        [HttpGet] // select
        public IActionResult GetPatient()
        {
            try
            {
                using (SqlConnection cn = new SqlConnection(cs))
                {
                    cn.Open();
                    string qry = "select * from Student ";
                    SqlCommand cmd = new SqlCommand(qry, cn);
                    SqlDataReader dr = cmd.ExecuteReader();
                    List<StudentIModelss> lst = new List<StudentIModelss>();
                    while (dr.Read())
                    {
                        StudentIModelss sm = new StudentIModelss();
                        sm.Sid = Convert.ToInt32(dr["Sid"]);
                        sm.Sname = Convert.ToString(dr["Sname"]) ?? "";
                        sm.Course = Convert.ToString(dr["Course"]) ?? "";
                        sm.Fees = Convert.ToInt32(dr["Fees"]);
                        sm.Mobile = Convert.ToString(dr["Mobile"]) ?? "";
                        lst.Add(sm);
                    }
                    if (lst.Count == 0)
                    {
                        return NotFound("no details found");
                    }
                    else
                    {
                        return Ok(lst);
                    }
                }
            }
            catch (SqlException ex)
            {
                return BadRequest("SQL Error: " + ex.Message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Error: " + ex.Message);
            }
        }

        [HttpGet("{Sid}")] // select by id
        public IActionResult GetDetailsByID(int Sid)
        {
            try
            {
                using (SqlConnection cn = new SqlConnection(cs))
                {
                    cn.Open();
                    string qry = "select * from student where Sid=@Sid  ";
                    SqlCommand cmd = new SqlCommand(qry, cn);
                    cmd.Parameters.AddWithValue("@Sid", Sid);
                    SqlDataReader dr = cmd.ExecuteReader();
                    List<StudentIModelss> lst = new List<StudentIModelss>();
                    while (dr.Read())
                    {
                        StudentIModelss sm = new StudentIModelss();
                        sm.Sid = Convert.ToInt32(dr["Sid"]);
                        sm.Sname = Convert.ToString(dr["Sname"]) ?? "";
                        sm.Course = Convert.ToString(dr["Course"]) ?? "";
                        sm.Fees = Convert.ToInt32(dr["Fees"]);
                        sm.Mobile = Convert.ToString(dr["Mobile"]) ?? "";
                        lst.Add(sm);
                    }
                    if (lst.Count == 0)
                    {
                        return NotFound("no details found");
                    }
                    else
                    {
                        return Ok(lst);
                    }
                }
            }
            catch (SqlException ex)
            {
                return BadRequest("SQL Error: " + ex.Message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Error: " + ex.Message);
            }
        }

        [HttpPut] // update
        public IActionResult UpadteData(int Sid, string Sname, string Course, int Fees, string Mobile)
        {
            try
            {
                using (SqlConnection cn = new SqlConnection(cs))
                {
                    cn.Open();
                    string qry = "update student set Sname=@Sname,Course=@Course,Fees=@Fees,Mobile=@Mobile where Sid=@Sid";
                    SqlCommand cmd = new SqlCommand(qry, cn);
                    cmd.Parameters.AddWithValue("@Sid", Sid);
                    cmd.Parameters.AddWithValue("@Sname", Sname);
                    cmd.Parameters.AddWithValue("@Course", Course);
                    cmd.Parameters.AddWithValue("@Fees", Fees);
                    cmd.Parameters.AddWithValue("@Mobile", Mobile);
                    int c = cmd.ExecuteNonQuery();
                    if (c != 0)
                    {
                        return Ok("Sucessful updation!!!!!!!!");
                    }
                    else
                    {
                        return BadRequest("Failed");
                    }
                }
            }
            catch (SqlException ex)
            {
                return BadRequest("SQL Error: " + ex.Message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Error: " + ex.Message);
            }
        }

        [HttpPatch] // update partial
        public IActionResult UpdatePartial(int Sid, string Course, int Fees)
        {
            try
            {
                using (SqlConnection cn = new SqlConnection(cs))
                {
                    cn.Open();
                    string qry = "update student set Course=@Course,Fees=@Fees where Sid=@Sid";
                    SqlCommand cmd = new SqlCommand(qry, cn);
                    cmd.Parameters.AddWithValue("@Sid", Sid);
                    cmd.Parameters.AddWithValue("@Course", Course);
                    cmd.Parameters.AddWithValue("@Fees", Fees);
                    int c = cmd.ExecuteNonQuery();
                    if (c != 0)
                    {
                        return Ok("update successfully");
                    }
                    else
                    {
                        return BadRequest("failed");
                    }
                }
            }
            catch (SqlException ex)
            {
                return BadRequest("SQL Error: " + ex.Message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Error: " + ex.Message);
            }
        }

        [HttpDelete("{Sid}")] // delete
        public IActionResult DeletePatient(int Sid)
        {
            try
            {
                using (SqlConnection cn = new SqlConnection(cs))
                {
                    cn.Open();
                    string qry = "delete from student where Sid=@Sid";
                    SqlCommand cmd = new SqlCommand(qry, cn);
                    cmd.Parameters.AddWithValue("@Sid", Sid);
                    int c = cmd.ExecuteNonQuery();
                    if (c != 0)
                    {
                        return Ok("Successfully deleted");
                    }
                    else
                    {
                        return BadRequest("Failed");
                    }
                }
            }
            catch (SqlException ex)
            {
                return BadRequest("SQL Error: " + ex.Message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Error: " + ex.Message);
            }
        }
    }
}
